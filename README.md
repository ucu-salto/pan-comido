# pan-comido

[![Deploy pan-comido](https://github.com/ucu-salto/pan-comido/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/ucu-salto/pan-comido/actions/workflows/deploy.yml)

**[🥖 Ver demo en vivo](https://pan-comido-elaborado.up.railway.app)** · [API y documentación (Swagger)](https://pan-comido.up.railway.app/docs)

Retos UCU - Pan Comido.

Roles:

- Cliente
- Recepción
- Jefe
- Administrador
- Panadero
- Envasado

## Usuarios de prueba

Creados por `database/scripts/101-seed-usuarios.sql`. Todos tienen la contraseña `5678`.

| Usuario     | Rol       |
| ----------- | --------- |
| `admin`     | ADMIN     |
| `panadero`  | PANADERO  |
| `recepcion` | RECEPCION |
| `cliente1`  | CLIENTE   |
| `cliente2`  | CLIENTE   |
| `cliente3`  | CLIENTE   |
| `cliente4`  | CLIENTE   |

## Generación automática de producciones

Genera las producciones de los próximos días:

```bash
cd api
npm run gen-prods
```

- Crea producciones desde hoy hasta hoy + DIAS_PRODUCCIONES - 1 (hoy incluido).
- No se generan producciones para los domingos.
- La cantidad de días se configura en el .env de la raíz con DIAS_PRODUCCIONES (por defecto 7).
- Las fechas que ya tienen al menos una producción se omiten, así que se puede ejecutar varias veces sin duplicar.
- Si se eliminan las producciones de un día dentro del rango, la próxima ejecución vuelve a crear la producción de ese día.

## Verificacion de funcionamiento del Chatbot

´´´bash 1
cd api
npm install
npm run dev

´´´bash 2
ngrok http 3000

-Vas a la Api e instalas las dependencias si es que no lo has hecho
-inicias el proyecto de la API
-desde ptra consola, activas la dependencia de NGrok para que los mensajes puedan procesarse
-mandas un mensaje al número de prueba (+1 555 641 2393) desde tu dispositivo movil
