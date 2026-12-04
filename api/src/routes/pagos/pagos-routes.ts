import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import {
  Pago,
  PagoInput,
} from "../../models/pagos-model.ts";
import type { Usuario } from "../../models/usuarios-models.ts";
import { pagosRepository } from "../../repositories/pagos-repository.ts";

declare module "fastify" {
  interface FastifyRequest {
    user?: Pick<Usuario, "id_usuario" | "rol">;
  }
}

const PedidoParams = Type.Object({
  id_pedido: Type.Integer({ minimum: 1 }),
});

const pagos: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.addHook("preHandler", async (request, reply) => {
    const usuario = request.user;
    if (!usuario) {
      return reply.unauthorized("Autenticación requerida");
    }
  });

  fastify.get("/:id_pedido", {
    schema: {
      tags: ["pagos"],
      summary: "Obtener los pagos de un pedido",
      params: PedidoParams,
      response: {
        200: Type.Array(Pago),
      },
    },
    handler: async (request, reply) => {
      const pago = await pagosRepository.getById(request.params.id_pedido);
      if (!pago) {
        return reply.notFound("Pedido no encontrado");
      }
      return [pago];
    },
  });

  fastify.post("/:id_pedido", {
    schema: {
      tags: ["pagos"],
      summary: "Registrar un pago para un pedido",
      params: PedidoParams,
      body: PagoInput,
      response: {
        201: Pago,
      },
    },
    handler: async (request, reply) => {
      const usuario = request.user;
      if (!usuario) {
        return reply.unauthorized("Autenticación requerida");
      }

      const pagosDelPedido = await pagosRepository.getAll();
      const numeroPago =
        pagosDelPedido
          .filter((pago) => pago.id_pedido === request.params.id_pedido)
          .reduce((max, pago) => Math.max(max, pago.numero_pago), 0) + 1;
      const pago = await pagosRepository.create({
        id_pedido: request.params.id_pedido,
        numero_pago: numeroPago,
        importe: request.body.importe,
        fecha: new Date().toISOString(),
        metodo_pago: request.body.metodo_pago,
        id_usuario: usuario.id_usuario,
      });
      return reply.code(201).send(pago);
    },
  });
};

export default pagos;
