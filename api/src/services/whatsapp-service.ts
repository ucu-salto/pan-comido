// Envío de mensajes por la WhatsApp Cloud API y validación de los webhooks.
// Lo usan el plugin (plugins/whatsapp.ts), las rutas (routes/whatsapp) y el
// script (enviar-mensaje.ts), así la llamada a Meta está en un solo lugar.

import { createHmac, timingSafeEqual } from "node:crypto";

export type WhatsappConfig = {
  phoneNumberId: string;
  accessToken: string;
  apiVersion: string;
};

// Lee la configuración para ENVIAR mensajes. Devuelve null si falta algún dato.
// (Recibir el webhook no necesita estos datos: usa WHATSAPP_VERIFY_TOKEN y
// WHATSAPP_APP_SECRET, que lee el plugin.)
export function leerConfigWhatsapp(): WhatsappConfig | null {
  const { WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, WHATSAPP_API_VERSION } =
    process.env;

  if (!WHATSAPP_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN) return null;

  return {
    phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
    accessToken: WHATSAPP_ACCESS_TOKEN,
    apiVersion: WHATSAPP_API_VERSION || "v27.0",
  };
}

// Meta firma cada POST del webhook con HMAC-SHA256 del cuerpo CRUDO, usando el
// app secret como clave, y lo manda en el header X-Hub-Signature-256 como
// "sha256=<hex>". Devuelve true solo si la firma coincide.
export function verificarFirma(
  cuerpoCrudo: Buffer,
  header: string | undefined,
  appSecret: string,
): boolean {
  if (!header?.startsWith("sha256=")) return false;

  const recibida = Buffer.from(header.slice("sha256=".length), "hex");
  const esperada = createHmac("sha256", appSecret).update(cuerpoCrudo).digest();

  // timingSafeEqual exige el mismo largo; compararlo así evita ataques de tiempo
  return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
}

export type ResultadoEnvio = { ok: boolean; status: number; data: unknown };

async function enviar(config: WhatsappConfig, mensaje: object): Promise<ResultadoEnvio> {
  const url = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messaging_product: "whatsapp", ...mensaje }),
  });
  return { ok: r.ok, status: r.status, data: await r.json() };
}

// Envía un texto. "to" va con código de país, sin "+" ni espacios (ej: 59899123456).
// Meta solo lo entrega si el usuario escribió en las últimas 24 horas
// (ventana de atención al cliente). Si no, hay que mandar una plantilla.
export function enviarTexto(
  config: WhatsappConfig,
  to: string,
  body: string,
): Promise<ResultadoEnvio> {
  return enviar(config, {
    recipient_type: "individual",
    to,
    type: "text",
    text: { body },
  });
}

// Envía una plantilla aprobada. Por defecto hello_world, la que trae Meta para
// probar y la que usa el curl de la consola (WhatsApp > API Setup).
export function enviarPlantilla(
  config: WhatsappConfig,
  to: string,
  nombre = "hello_world",
  idioma = "en_US",
): Promise<ResultadoEnvio> {
  return enviar(config, {
    to,
    type: "template",
    template: { name: nombre, language: { code: idioma } },
  });
}

// Envía el formulario de pedido (WhatsApp Flow) como mensaje interactivo.
// Solo llega si el cliente escribió en las últimas 24 horas.
// modo "draft" manda la versión en borrador (sirve mientras el flujo no está publicado).
export function enviarFlow(
  config: WhatsappConfig,
  to: string,
  flowId: string,
  flowToken: string,
  modo: "published" | "draft" = "published",
): Promise<ResultadoEnvio> {
  return enviar(config, {
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "flow",
      header: { type: "text", text: "Pan Comido 🥖" },
      body: { text: "Tocá el botón para armar tu pedido." },
      footer: { text: "Elegí productos, cantidades y fecha" },
      action: {
        name: "flow",
        parameters: {
          flow_message_version: "3",
          flow_id: flowId,
          flow_token: flowToken,
          flow_cta: "Hacer pedido",
          flow_action: "navigate",
          flow_action_payload: { screen: "PEDIDO" },
          mode: modo,
        },
      },
    },
  });
}
