import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import { verificarFirma } from "../../services/whatsapp-service.ts";

// Webhook de la WhatsApp Cloud API.
// Por el autoload, queda en /whatsapp/webhook (el prefijo sale del nombre de la carpeta).
// No lleva fastify.authenticate: quien llama es Meta, no un usuario logueado.
// En la consola de Meta, la Callback URL es https://<url-publica>/whatsapp/webhook
// (ver documentacion/whatsapp.md).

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
  // Meta firma el cuerpo CRUDO (los bytes tal cual llegan). Si se parsea y se
  // vuelve a serializar, la firma no coincide. Por eso, solo en estas rutas,
  // guardamos el cuerpo crudo en request.rawBody y después usamos el parser JSON
  // por defecto de Fastify. El resto de la API no se ve afectado (encapsulamiento).
  fastify.removeContentTypeParser("application/json");
  const parserJson = fastify.getDefaultJsonParser("error", "ignore");
  fastify.addContentTypeParser(
    "application/json",
    { parseAs: "buffer" },
    function (request, body, done) {
      request.rawBody = body as Buffer;
      parserJson(request, (body as Buffer).toString("utf8"), done);
    },
  );

  // Verificación: Meta hace este GET una vez, cuando tocás "Verificar y guardar"
  // en WhatsApp > Configuración > Webhook.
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
      const {
        "hub.mode": mode,
        "hub.challenge": challenge,
        "hub.verify_token": token,
      } = request.query;

      if (fastify.whatsapp.verifyToken && mode === "subscribe" && token === fastify.whatsapp.verifyToken) {
        fastify.log.info("WEBHOOK VERIFIED");
        return reply.code(200).type("text/plain").send(challenge);
      }
      return reply.forbidden();
    },
  });

  // Mensajes entrantes y estados (sent, delivered, read, failed).
  fastify.post("/webhook", {
    schema: {
      tags: ["whatsapp"],
      summary: "Mensajes y estados entrantes (lo llama Meta, firmado con X-Hub-Signature-256)",
    },
    handler: async function (request, reply) {
      // 1. Solo aceptamos lo que firmó Meta con nuestro app secret.
      const { appSecret } = fastify.whatsapp;
      if (!appSecret) {
        fastify.log.warn("WhatsApp: llegó un webhook pero falta WHATSAPP_APP_SECRET en el .env");
        return reply.forbidden("Falta configurar WHATSAPP_APP_SECRET");
      }
      const firma = request.headers["x-hub-signature-256"];
      if (!request.rawBody || !verificarFirma(request.rawBody, typeof firma === "string" ? firma : undefined, appSecret)) {
        fastify.log.warn("WhatsApp: webhook con firma inválida, se rechaza");
        return reply.forbidden("Firma inválida");
      }

      // 2. Igual que el ejemplo de la documentación de Meta: fecha y cuerpo completo.
      const timestamp = new Date().toISOString().replace("T", " ").slice(0, 19);
      fastify.log.info(`\n\nWebhook received ${timestamp}\n\n${JSON.stringify(request.body, null, 2)}`);

      // 3. Respondemos 200 enseguida para que Meta no reintente;
      //    el procesamiento sigue después.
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

declare module "fastify" {
  interface FastifyRequest {
    // Cuerpo tal cual llegó, para validar la firma de Meta (solo en /whatsapp)
    rawBody?: Buffer;
  }
}

export default whatsapp;
