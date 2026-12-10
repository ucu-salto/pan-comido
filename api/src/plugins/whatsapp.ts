import fp from "fastify-plugin";
import {
  enviarTexto,
  leerConfigWhatsapp,
} from "../services/whatsapp-service.ts";

// Deja disponible fastify.whatsapp para cualquier ruta.
// Si falta configuración en el .env, la API arranca igual y solo avisa
// por consola: así nadie del equipo queda bloqueado sin las credenciales de Meta.

export type WhatsappClient = {
  habilitado: boolean;
  verifyToken: string | undefined;
  enviarTexto(to: string, body: string): Promise<unknown>;
};

export default fp(
  async (fastify) => {
    const config = leerConfigWhatsapp({ requiereVerifyToken: true });

    if (!config) {
      fastify.log.warn(
        "WhatsApp deshabilitado: faltan WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN o WHATSAPP_VERIFY_TOKEN en el .env",
      );
    }

    fastify.decorate("whatsapp", {
      habilitado: config !== null,
      verifyToken: config?.verifyToken,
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
