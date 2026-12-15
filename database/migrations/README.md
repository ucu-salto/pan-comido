# Migraciones de base de datos

Esta carpeta es **opcional**. Mientras no tenga archivos `.sql`, no pasa nada: la base de producción queda como está y el flujo de siempre (`database/scripts` + `docker compose`) sigue igual.

Cuando el equipo decida usarla, cada cambio de esquema que tenga que llegar a producción va acá como **un archivo nuevo**, y el deploy lo aplica solo.

## Cómo escribir una migración

1. Crear un archivo con este nombre:

   ```
   AAAAMMDD_HHMM_descripcion_corta.sql
   ```

   Ejemplo: `20261216_1430_agregar_telefono_alternativo.sql`

   Se aplican en orden alfabético, así que la fecha y hora al principio definen el orden y evitan choques entre dos personas.

2. Escribir **solo el cambio**, partiendo de la base como está hoy:

   ```sql
   ALTER TABLE clientes ADD COLUMN telefono_alternativo VARCHAR(30);
   ```

3. Probarla en local (con la base del `docker compose` levantada):

   ```bash
   cd api
   node ../infra/migrate.mjs --estado   # muestra qué falta aplicar
   node ../infra/migrate.mjs            # la aplica
   ```

4. Commit y PR como siempre. El CI la aplica sobre una base nueva antes de los tests, y al mergear a main, el deploy la aplica en producción.

## Reglas

- **Una migración aplicada no se edita nunca.** Si hay que corregir algo, se crea otra migración. El migrador lo controla: si un archivo ya aplicado cambió, el deploy se corta.
- **Cuidar los datos.** En producción hay datos reales. Por ejemplo, para agregar una columna `NOT NULL` a una tabla con filas, primero se agrega con un `DEFAULT` o se completa con un `UPDATE`.
- **Sin `BEGIN` ni `COMMIT`.** Cada migración ya corre en su propia transacción: si falla, no se aplica nada de esa migración.
  - Excepción: si la migración no puede correr dentro de una transacción (por ejemplo `CREATE INDEX CONCURRENTLY`), la **primera línea** tiene que ser `-- sin-transaccion`.
- **Sin datos de prueba.** Los seeds (usuarios de ejemplo, pedidos inventados) siguen en `database/scripts/1xx-*`, que solo se cargan en local y en CI. Acá va únicamente lo que tiene que existir en producción.
- **Que no se pisen con `database/scripts`.** Un cambio que va en una migración no se repite editando los scripts, porque el CI aplicaría el mismo cambio dos veces y fallaría. Ver `infra/README.md`.

Detalles del mecanismo, la configuración de producción y los backups: [`infra/README.md`](../../infra/README.md).
