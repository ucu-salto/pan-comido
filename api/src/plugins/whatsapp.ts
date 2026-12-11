import fp from "fastify-plugin";
import { enviarTexto, leerConfigWhatsapp } from "../services/whatsapp-service.ts";

// Deja disponible fastify.whatsapp para cualquier ruta.
// Si falta configuración en el .env, la API arranca igual y solo avisa
// por consola: así nadie del equipo queda bloqueado sin las credenciales de Meta.
//
// Recibir y enviar se configuran por separado:
// - Recibir (webhook): WHATSAPP_VERIFY_TOKEN y WHATSAPP_APP_SECRET.
// - Enviar: WHATSAPP_PHONE_NUMBER_ID y WHATSAPP_ACCESS_TOKEN.

export type WhatsappClient = {
  habilitado: boolean;
  verifyToken: string | undefined;
  appSecret: string | undefined;
  enviarTexto(to: string, body: string): Promise<unknown>;
};

export default fp(
  async (fastify) => {
    const config = leerConfigWhatsapp();
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || undefined;
    const appSecret = process.env.WHATSAPP_APP_SECRET || undefined;

    if (!verifyToken) {
      fastify.log.warn("WhatsApp: falta WHATSAPP_VERIFY_TOKEN, Meta no va a poder verificar el webhook");
    }
    if (!appSecret) {
      fastify.log.warn("WhatsApp: falta WHATSAPP_APP_SECRET, el webhook va a rechazar los POST (no puede validar la firma)");
    }
    if (!config) {
      fastify.log.warn("WhatsApp: faltan WHATSAPP_PHONE_NUMBER_ID o WHATSAPP_ACCESS_TOKEN, no se van a enviar mensajes");
    }

    fastify.decorate("whatsapp", {
      habilitado: config !== null,
      verifyToken,
      appSecret,
      async enviarTexto(to: string, body: string) {
        if (!config) {
          fastify.log.warn({ to }, "WhatsApp deshabilitado, no se envía el mensaje");
          return null;
        }
        const { ok, data } = await enviarTexto(config, to, body);
        if (!ok) fastify.log.error({ data }, "WhatsApp: error al enviar");
        return data;
      },
    } satisfies WhatsappClient);
  },
  { name: "whatsapp" },
);

declare module "fastify" {
  interface FastifyInstance {
    whatsapp: WhatsappClient;
  }
}
