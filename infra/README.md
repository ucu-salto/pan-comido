# Infraestructura de Pan Comido

Documentación del equipo de infraestructura (Reto III): cómo se prueba, se despliega y se mantiene la base de datos de producción.

## Resumen

| Pieza | Dónde | Qué hace |
|---|---|---|
| CI | `.github/workflows/ci.yml` | En cada PR a main: gitleaks, tests con Postgres 18, compilación TypeScript, imagen Docker + smoke |
| Deploy | `.github/workflows/deploy.yml` | En cada push a main: corre el CI y, si pasa, `railway up` al servicio `api` + smoke en producción |
| Imagen | `api/Dockerfile` | Multi-etapa, Node 26, sin root |
| Producción | Railway, proyecto `pan-comido` | Servicio `api` + servicio `Postgres` (18), conectados por red privada |
| Migraciones | `infra/migrate.mjs` + `database/migrations/` | **Opt-in.** Aplica cambios de esquema en cada deploy (ver abajo) |

Los secretos de la app (`PG*`, `FASTIFY_SECRET`, `WHATSAPP_*`) viven en las variables del servicio `api` en Railway. Los del pipeline (`RAILWAY_TOKEN` y los IDs), en el environment `production` de GitHub. Ninguno en el repo.

---

## Base de datos de producción

### Estado actual (punto de partida)

- Postgres 18 en Railway.
- Cargada **a mano** el 14/12/2026 con todos los scripts de `database/scripts` del commit **`c28ba22`**, **incluidos los datos de prueba** (`100`–`103`: usuarios con contraseña de ejemplo, pedidos y pagos inventados).
- Ese esquema es la **línea base**: las migraciones parten de ahí.

> ⚠️ **Antes de que el cliente use el sistema con datos reales**, hay que eliminar los datos de prueba, sobre todo los usuarios con contraseña conocida. Mientras no haya datos reales, alcanza con recargar la base solo con el esquema (scripts `0*`) y crear el usuario administrador real.

### Cómo llegan los cambios de esquema a producción

Hay dos formas de trabajar. **La elige desarrollo**, y la infraestructura funciona con las dos.

| | Sin migraciones (como hoy) | Con migraciones |
|---|---|---|
| Dónde se escribe un cambio | Se edita `database/scripts/*.sql` | Archivo nuevo en `database/migrations/` |
| Local | `docker compose down -v && docker compose up` | Igual, más `node ../infra/migrate.mjs` desde `api/` |
| CI | Base nueva con los scripts | Base nueva con los scripts + migraciones |
| Producción | **No cambia sola.** Hay que aplicar el cambio a mano | Se aplica sola en el deploy, antes de publicar la versión nueva |
| Con datos reales | Riesgoso: cada cambio es un SQL a mano | Seguro: cambios incrementales, registrados y probados en CI |

**Si desarrollo no adopta migraciones, no cambia nada:** `database/migrations/` queda sin `.sql`, el migrador termina sin conectarse a la base, y producción queda como está.

---

## Migraciones: cómo funciona `infra/migrate.mjs`

- Lee los `.sql` de `database/migrations/` en orden alfabético.
- **Si no hay ninguno, termina sin conectarse a la base.** Por eso es opt-in.
- Registra cada migración aplicada en la tabla `schema_migrations` (nombre, checksum y fecha). La tabla se crea con la primera migración.
- Aplica solo las pendientes, **cada una en su transacción**. Si una falla, no queda nada a medias, el comando sale con error y el deploy se corta. La versión anterior de la API sigue publicada.
- **Si una migración ya aplicada se modificó, falla.** Los cambios van en archivos nuevos.
- Usa un *advisory lock*, así que dos deploys simultáneos no migran a la vez.
- Se conecta con las mismas variables `PG*` que la API. En local, las toma del `.env` de la raíz.
- No tiene dependencias propias: usa el paquete `pg` de la API.

```bash
cd api
node ../infra/migrate.mjs --estado   # qué falta aplicar (no cambia nada)
node ../infra/migrate.mjs            # aplica las pendientes
```

Cómo escribir una migración: [`database/migrations/README.md`](../database/migrations/README.md).

### Activación (lo hace infra cuando llegue la primera migración)

Hasta entonces no hace falta tocar nada en Railway ni en el CI.

**0. Comprobar que la línea base coincide con los scripts.**
Producción tiene el esquema de `c28ba22`. Si los scripts cambiaron después, ese cambio no está en producción:

```bash
git diff c28ba22 -- database/scripts
```

- Sin diferencias: listo.
- Con diferencias en scripts `0*` (esquema): la primera migración tiene que hacer ese mismo cambio sobre la base actual. Si todavía no hay datos reales, otra opción es recargar la base una última vez con los scripts actuales.

**1. CI: aplicar las migraciones antes de los tests.**
En `.github/workflows/ci.yml`, job `api-tests`, después de "Instalar dependencias":

```yaml
      - name: Aplicar migraciones (si hay)
        working-directory: api
        run: node ../infra/migrate.mjs
```

Así se prueba cada migración sobre una base nueva, igual que producción, antes de que llegue a main. Sin migraciones, el paso no hace nada.

**2. Railway: comando de pre-deploy.**
Servicio `api` → **Settings → Deploy → Pre-deploy Command**:

```
node infra/migrate.mjs
```

Railway lo ejecuta en la imagen recién construida, después del build y antes de publicar la versión nueva, con las variables del servicio y acceso a la red privada. Si falla, la versión nueva no se publica.

> Se configura en el panel y **no en `railway.json`**: Railway deprecó la configuración por archivo (*Config as Code*) y los servicios nuevos no la leen. Ver "Configuración de Railway" más abajo.

**3. Backups.**
Servicio `Postgres` → **Backups**: activar backups automáticos y hacer uno manual antes de cada deploy que traiga migraciones.

### Si una migración falla en producción

1. El deploy se corta y la API anterior sigue andando.
2. Leer el log del pre-deploy en Railway (Deployments → el deploy fallido).
3. Corregir con una **migración nueva** (o arreglar la que falló, si nunca se aplicó) y volver a mergear.
4. Si una migración se aplicó y dejó datos mal, restaurar el backup previo desde la pestaña Backups.

---

## Configuración de Railway

Railway deprecó `railway.json` (*Config as Code*): los servicios nuevos no lo leen, y los viejos dejan de leerlo con el corte anunciado. El servicio `api` se creó en diciembre de 2026, así que lo más probable es que **ignore el `railway.json` del repo**.

Antes del primer deploy real de la API, verificar en el servicio `api` → **Settings**:

| Sección | Campo | Valor |
|---|---|---|
| Build | Builder | Dockerfile |
| Build | Dockerfile Path | `api/Dockerfile` |
| Deploy | Healthcheck Path | `/` |
| Deploy | Restart Policy | On Failure (3 reintentos) |
| Deploy | Pre-deploy Command | `node infra/migrate.mjs` (recién al activar migraciones) |

Si un campo muestra el aviso de que el valor viene de `railway.json`, el archivo se está leyendo. Si no, hay que cargarlo a mano en el panel.

> **Página de mantenimiento:** el repo `Reto-Infra` publica una página temporal en este mismo servicio, con su `Dockerfile` en la raíz. Cuando el panel tenga `Dockerfile Path = api/Dockerfile` o el pre-deploy configurado, ese workflow ya no va a poder desplegar. Es lo deseado: una vez publicada la API, la página de mantenimiento no se vuelve a usar.
