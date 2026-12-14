# WhatsApp Cloud API: webhook y mensaje de prueba

Basado en la guía de Meta «Set up a WhatsApp echo bot» y en «Create a webhook endpoint».

## Qué hay en la API

| Qué | Dónde |
|---|---|
| `GET /whatsapp/webhook`: verificación (Meta la llama una vez) | `api/src/routes/whatsapp/whatsapp-routes.ts` |
| `POST /whatsapp/webhook`: mensajes y estados entrantes | el mismo archivo |
| Validación de la firma `X-Hub-Signature-256` y envío de mensajes | `api/src/services/whatsapp-service.ts` |
| Chatbot: qué responder a cada mensaje (comandos) | `api/src/services/chatbot.ts` |
| Script de mensaje de prueba | `api/src/enviar-mensaje.ts` (`npm run enviar-mensaje`) |

- El `GET` responde `200` con el `hub.challenge` si `hub.mode` es `subscribe` y `hub.verify_token` coincide con `WHATSAPP_VERIFY_TOKEN`. Si no, responde `403`.
- El `POST` solo acepta lo que firmó Meta: calcula HMAC-SHA256 del cuerpo crudo con `WHATSAPP_APP_SECRET` y lo compara con `X-Hub-Signature-256`. Si no coincide, responde `403`. Si coincide, muestra en la consola la fecha y el JSON completo (como el ejemplo de Meta), responde `200` enseguida y después contesta con el chatbot (ver «Chatbot»).

## Chatbot

Mientras la API está levantada (`npm run dev`), cada mensaje recibido aparece en la consola con dos líneas:

```
📩 WhatsApp | Ana (59899123456): ¿Me pasás el MENÚ?
📤 WhatsApp | a Ana (59899123456): comando "menu"
```

| El cliente escribe | El bot responde |
|---|---|
| `menu` / `menú` (también dentro de una frase: «¿me pasás el menú?») | Los productos activos de la base |
| `precios` / `precio` | Cada producto activo con su peso y su precio por unidad |
| Cualquier otra cosa (un saludo, una foto, un audio…) | La lista de comandos |

- No importan las mayúsculas, las tildes ni los signos: «MENÚ!» y «menu» son lo mismo.
- La palabra tiene que estar completa: «menudo» no activa `menu`.
- Si una respuesta pasa los 4096 caracteres (el máximo de WhatsApp), se manda en varios mensajes.

**Agregar un comando:** sumá un objeto a la lista `comandos` de `chatbot.ts` con `palabras` (en minúscula y sin tildes), `descripcion` y `responder`. La lista de comandos que recibe el cliente se arma sola.

## 1. Variables de entorno

Copiá la sección de WhatsApp de `.env.example` a tu `.env` (en la raíz del proyecto) y completá los valores reales.
**El `.env` no se sube a GitHub. En `.env.example` van solo valores de ejemplo.**

| Variable | De dónde sale |
|---|---|
| `WHATSAPP_VERIFY_TOKEN` | La inventamos nosotros. Se pone igual en la consola de Meta (paso 3). |
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp > Configuración de la API > Generar token. El temporal vence en unas 24 horas. |
| `WHATSAPP_APP_SECRET` | Configuración de la app > Básica > Clave secreta de la app. |
| `WHATSAPP_APP_ID` | Configuración de la app > Básica > Identificador de la app. |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp > Configuración de la API > Identificador del número de teléfono. |
| `WHATSAPP_NUMERO_PRUEBA` | Tu número, con código de país, sin `+` ni espacios (ej: `59899123456`). Tiene que estar agregado como destinatario en WhatsApp > Configuración de la API. |
| `WHATSAPP_API_VERSION` | Versión de la Graph API (ej: `v27.0`). |

## 2. URL pública con ngrok

WhatsApp no puede llegar a `localhost`, así que hace falta una URL pública con HTTPS.

1. Creá una cuenta gratis en https://ngrok.com e instalá el agente.
2. Conectalo a tu cuenta (una sola vez). El token está en el panel de ngrok:
   ```bash
   ngrok config add-authtoken <TU_TOKEN_DE_NGROK>
   ```
3. Levantá la API (`cd api && npm run dev`) y, en otra terminal:
   ```bash
   ngrok http 3000
   ```
4. Copiá la URL de `Forwarding` (por ejemplo `https://abcd-1234.ngrok-free.app`).
   En http://127.0.0.1:4040 se ven todas las peticiones que llegan, con el cuerpo y la respuesta.

## 3. Configurar el webhook en la consola de Meta

1. developers.facebook.com > tu app > **WhatsApp > Configuración**.
2. En **Webhook**, poné:
   - **URL de devolución de llamada:** `https://<tu-url-de-ngrok>/whatsapp/webhook`
   - **Token de verificación:** el mismo valor que `WHATSAPP_VERIFY_TOKEN`
3. Tocá **Verificar y guardar**. En la consola de la API tiene que aparecer `WEBHOOK VERIFIED`.
4. En **Campos del webhook**, suscribite a **messages**.

Si reiniciás ngrok y cambia la URL, hay que actualizarla en Meta.

## 4. Probar que llegan los mensajes

- **Desde Meta:** al lado del campo **messages**, tocá **Probar**. En la consola de la API aparece `Webhook received <fecha>` con el JSON.
- **Con un mensaje real:** desde tu WhatsApp, escribile al número de prueba. En la consola aparecen el JSON y las líneas `📩` y `📤`. Probá con «hola» (te llega la lista de comandos), «menú» y «precios».

## 5. Mandar un mensaje de prueba con el script

Desde la carpeta `api`:

```bash
# Plantilla hello_world a WHATSAPP_NUMERO_PRUEBA (lo mismo que el curl de la consola de Meta)
npm run enviar-mensaje

# Plantilla hello_world a otro número
npm run enviar-mensaje -- 59899123456

# Texto libre (solo llega si ese número te escribió en las últimas 24 horas)
npm run enviar-mensaje -- 59899123456 "Hola desde Pan Comido"
```

El script arma con `fetch` la misma petición que el curl de Meta:

```
POST https://graph.facebook.com/<WHATSAPP_API_VERSION>/<WHATSAPP_PHONE_NUMBER_ID>/messages
Authorization: Bearer <WHATSAPP_ACCESS_TOKEN>
Content-Type: application/json

{ "messaging_product": "whatsapp", "to": "<numero>", "type": "template",
  "template": { "name": "hello_world", "language": { "code": "en_US" } } }
```

## Problemas comunes

| Síntoma | Causa |
|---|---|
| «Verificar y guardar» falla | La API o ngrok no están corriendo, la URL no termina en `/whatsapp/webhook` o el token no coincide con `WHATSAPP_VERIFY_TOKEN`. |
| Los `POST` dan `403` | `WHATSAPP_APP_SECRET` falta o no es el de esta app. |
| El script da `401` | El access token venció. Generá uno nuevo. |
| El texto no llega pero la plantilla sí | Ese número no te escribió en las últimas 24 horas. Mandá primero la plantilla y que te conteste. |
| Error `131030` | El número no está agregado como destinatario en la consola de Meta. |
