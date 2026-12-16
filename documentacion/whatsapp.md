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
📩 WhatsApp | Ana (59899123456): ¿Me pasás los PRECIOS?
📤 WhatsApp | a Ana (59899123456): precios
```

| El cliente escribe | El bot responde |
|---|---|
| `precios` / `precio` / `menu` / `menú` (también dentro de una frase: «¿me pasás el menú?») | El menú: cada producto activo con su peso y su precio por unidad |
| `pedido` / `pedir` (también «ingresar pedido», «quiero pedir») | Empieza un pedido por chat (ver «Pedido por chat») |
| `repetir pedido` / `repetir` / `repetí` | Empieza un pedido con los mismos productos del último pedido confirmado (ver «Repetir pedido») |
| Cualquier otra cosa (un saludo, una foto, un audio…) | La lista de comandos, con el enlace para entrar al sitio |

- No importan las mayúsculas, las tildes ni los signos: «MENÚ!» y «menu» son lo mismo.
- La palabra tiene que estar completa: «menudo» no activa `menu`.
- Ya no hay comando `ingresar`: el enlace al login va siempre al final de la lista de comandos.
- Si una respuesta pasa los 4096 caracteres (el máximo de WhatsApp), se manda en varios mensajes.

### Pedido por chat

Mientras el WhatsApp Flow está desactivado, el pedido se hace por mensajes:

1. El cliente escribe `pedido`. El bot le manda el menú con precios.
2. El cliente manda **un producto por mensaje**, con la cantidad adelante si quiere: «catalán», «2 catalanes», «3 catalán c/sésamo», «una vienita». Se acepta el nombre o la descripción del producto, en singular o plural. Si repite un producto, se suman las cantidades.
3. Después de cada producto el bot responde:
   ```
   🧾 Pedido actual
   • catalán x2: $ 20
   • vienita x1: $ 8
   Precio total del pedido: $ 28
   ```
4. Si el mensaje no es un producto, el bot pregunta si quiere terminar:
   - `si` → confirma el pedido y le manda el detalle con el total.
   - `no` → sigue el pedido; puede mandar más productos.
   - `cancelar` → descarta el pedido.
   - Cualquier otra cosa → repite la pregunta.

En la consola, cada paso aparece en la línea `📤` (`pedido: agregó 2 x catalán`, `pedido: pregunta si termina`, `pedido: confirmado`…) y el pedido confirmado se muestra completo:

```
🧾 PEDIDO CONFIRMADO | Ana (59899123456) | total $ 28
   - 2 x catalán (id 6) = $ 20
   - 1 x vienita (id 9) = $ 8
```

### Repetir pedido

El cliente escribe `repetir pedido` y el bot arma un pedido nuevo con los productos y cantidades de su **último pedido confirmado**:

- Usa los **precios de hoy**, no los de aquella vez.
- Los productos que ya no están en el menú se dejan afuera y el bot avisa con «⚠️ Ya no tenemos: …».
- Después sigue igual que un pedido normal: puede agregar más productos y terminar con `si`, `no` o `cancelar`. Si cancela, el último pedido confirmado no se pierde.
- Si el número todavía no confirmó ningún pedido, o ninguno de esos productos sigue en el menú, el bot le avisa y le sugiere escribir `pedido`.

**Importante:** por ahora el pedido en curso se guarda en memoria (no en la base). Si la API se reinicia se pierde, y si el cliente no escribe durante 30 minutos se descarta. El pedido confirmado todavía **no se guarda** en la tabla `pedidos`: el último de cada número (el que usa `repetir pedido`) también queda en memoria y se pierde si la API se reinicia.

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
- **Con un mensaje real:** desde tu WhatsApp, escribile al número de prueba. En la consola aparecen el JSON y las líneas `📩` y `📤`. Probá con «hola» (te llega la lista de comandos), «precios» y «pedido».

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
