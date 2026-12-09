// Envío de mensajes por la WhatsApp Cloud API.
// Lo usan el plugin (plugins/whatsapp.ts) y el script (enviar-mensaje.ts),
// así la llamada a Meta está en un solo lugar.

export type WhatsappConfig = {
  phoneNumberId: string;
  accessToken: string;
  verifyToken?: string;
  apiVersion: string;
};

// Lee la configuración de process.env. Devuelve null si falta algún dato.
export function leerConfigWhatsapp(
  opciones: { requiereVerifyToken?: boolean } = {},
): WhatsappConfig | null {
  const {
    WHATSAPP_PHONE_NUMBER_ID,
    WHATSAPP_ACCESS_TOKEN,
    WHATSAPP_VERIFY_TOKEN,
    WHATSAPP_API_VERSION,
  } = process.env;

  if (!WHATSAPP_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN) return null;
  if (opciones.requiereVerifyToken && !WHATSAPP_VERIFY_TOKEN) return null;

  return {
    phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
    accessToken: WHATSAPP_ACCESS_TOKEN,
    verifyToken: WHATSAPP_VERIFY_TOKEN,
    apiVersion: WHATSAPP_API_VERSION || "v27.0",
  };
}

export type ResultadoEnvio = { ok: boolean; data: unknown };

// Envía un texto. "to" va con código de país, sin "+" ni espacios (ej: 59899123456).
export async function enviarTexto(
  config: WhatsappConfig,
  to: string,
  body: string,
): Promise<ResultadoEnvio> {
  const url = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });
  return { ok: r.ok, data: await r.json() };
}
