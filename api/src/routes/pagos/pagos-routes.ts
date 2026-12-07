import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import {
  Pago,
  PagoInput,
  PagoUpdate,
} from "../../models/pagos-model.ts";
import { pagosRepository } from "../../repositories/pagos-repository.ts";

const PedidoParams = Type.Object({
  id_pedido: Type.Integer({ minimum: 1 }),
});

const PagoParams = Type.Object({
  id_pedido: Type.Integer({ minimum: 1 }),
  numero_pago: Type.Integer({ minimum: 1 }),
});

const pagos: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.get("/", {
    schema: {
      tags: ["pagos"],
      summary: "Obtener todos los pagos",
      response: {
        200: Type.Array(Pago),
      },
    },
    handler: async () => pagosRepository.getAll(),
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
    handler: async (request) =>
      pagosRepository.getByOrder(request.params.id_pedido),
  });

  fastify.get("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Obtener un pago",
      params: PagoParams,
      response: {
        200: Pago,
      },
    },
    handler: async (request, reply) => {
      const pago = await pagosRepository.getById(
        request.params.id_pedido,
        request.params.numero_pago,
      );
      if (!pago) return reply.notFound("Pago no encontrado");
      return pago;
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
      const pagosDelPedido = await pagosRepository.getAll();
      const numeroPago =
        pagosDelPedido
          .filter((pago) => pago.id_pedido === request.params.id_pedido)
          .reduce((max, pago) => Math.max(max, pago.numero_pago), 0) + 1;
      const pago = await pagosRepository.create(request.body, {
        id_pedido: request.params.id_pedido,
        numero_pago: numeroPago,
        fecha: new Date().toISOString(),
        id_usuario: request.body.id_usuario,
      });
      return reply.code(201).send(pago);
    },
  });

  fastify.put("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Modificar un pago",
      params: PagoParams,
      body: PagoInput,
      response: {
        200: Pago,
      },
    },
    handler: async (request, reply) => {
      const pago = await pagosRepository.update(
        request.params.id_pedido,
        request.params.numero_pago,
        request.body,
      );
      if (!pago) return reply.notFound("Pago no encontrado");
      return pago;
    },
  });

  fastify.patch("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Editar un pago",
      params: PagoParams,
      body: PagoUpdate,
      response: {
        200: Pago,
      },
    },
    handler: async (request, reply) => {
      const pago = await pagosRepository.update(
        request.params.id_pedido,
        request.params.numero_pago,
        request.body,
      );
      if (!pago) return reply.notFound("Pago no encontrado");
      return pago;
    },
  });

  fastify.delete("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Eliminar un pago",
      params: PagoParams,
    },
    handler: async (request, reply) => {
      const eliminado = await pagosRepository.delete(
        request.params.id_pedido,
        request.params.numero_pago,
      );
      if (!eliminado) return reply.notFound("Pago no encontrado");
      return reply.code(204).send();
    },
  });
};

export default pagos;
