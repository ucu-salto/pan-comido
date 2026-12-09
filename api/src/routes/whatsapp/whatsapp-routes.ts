import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";

// Webhook de la WhatsApp Cloud API.
// Por el autoload, queda en /whatsapp/webhook (el prefijo sale del nombre de la carpeta).
// No lleva fastify.authenticate: quien llama es Meta, no un usuario logueado.

// Solo tipamos lo que usamos; el resto del payload de Meta se ignora.
type MensajeEntrante = {
  from: string;
  id: string;
  type: string;
  text?: { body: string };
};
type EstadoMensaje = {
  id: string;
  status: string;
  errors?: { code: number; title: string; message?: string; error_data?: { details?: string } }[];
};
type WebhookBody = {
  entry?: {
    changes?: {
      value?: {
        contacts?: { wa_id: string; profile?: { name?: string } }[];
        messages?: MensajeEntrante[];
        statuses?: EstadoMensaje[];
      };
    }[];
  }[];
};

const whatsapp: FastifyPluginAsyncTypebox = async (fastify) => {
  // Verificación: Meta hace este GET una vez cuando configurás el webhook.
  fastify.get("/webhook", {
    schema: {
      tags: ["whatsapp"],
      summary: "Verificación del webhook (lo llama Meta)",
      querystring: Type.Object({
        "hub.mode": Type.Optional(Type.String()),
        "hub.verify_token": Type.Optional(Type.String()),
        "hub.challenge": Type.Optional(Type.String()),
      }),
    },
    handler: async function (request, reply) {
      const q = request.query;
      if (
        fastify.whatsapp.verifyToken &&
        q["hub.mode"] === "subscribe" &&
        q["hub.verify_token"] === fastify.whatsapp.verifyToken
      ) {
        fastify.log.info("WhatsApp: webhook verificado");
        return reply.type("text/plain").send(q["hub.challenge"]);
      }
      return reply.forbidden();
    },
  });

  // Mensajes entrantes y estados (sent, delivered, read, failed).
  fastify.post("/webhook", {
    schema: {
      tags: ["whatsapp"],
      summary: "Mensajes y estados entrantes (lo llama Meta)",
    },
    handler: async function (request, reply) {
      // Respondemos 200 enseguida para que Meta no reintente;
      // el procesamiento sigue después.
      reply.code(200).send();

      const body = request.body as WebhookBody;
      for (const entry of body.entry ?? []) {
        for (const change of entry.changes ?? []) {
          const value = change.value;
          if (!value) continue;

          for (const s of value.statuses ?? []) {
            fastify.log.info(`WhatsApp: estado ${s.status} para mensaje ${s.id}`);
            for (const e of s.errors ?? []) {
              fastify.log.warn(
                `WhatsApp:   motivo [${e.code}] ${e.title} - ${e.error_data?.details ?? e.message ?? ""}`,
              );
            }
          }

          for (const msg of value.messages ?? []) {
            const nombre = value.contacts?.find((c) => c.wa_id === msg.from)?.profile?.name;
            const texto = msg.text?.body ?? `(${msg.type})`;
            fastify.log.info(
              `WhatsApp: mensaje de ${nombre ? `${nombre} ` : ""}(${msg.from}): ${texto}`,
            );

            // Eco de prueba, igual que en el proyecto de pruebas.
            // Sacalo o cambialo cuando definan qué tiene que hacer el bot.
            try {
              await fastify.whatsapp.enviarTexto(
                msg.from,
                msg.type === "text"
                  ? `Recibí: ${texto}`
                  : "Por ahora solo entiendo mensajes de texto 🙂",
              );
            } catch (err) {
              fastify.log.error({ err }, "WhatsApp: error respondiendo");
            }
          }
        }
      }
    },
  });
};

export default whatsapp;
