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
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async () => {
      return pagosRepository.getAll();
    },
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
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request) => {
      return pagosRepository.getByOrder(request.params.id_pedido);
    },
  });

  fastify.get("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Obtener un pago puntual de un pedido",
      params: PagoParams,
      response: {
        200: Pago,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request, reply) => {
      const { id_pedido, numero_pago } = request.params;
      const pago = await pagosRepository.getById(id_pedido, numero_pago);
      if (!pago) {
        return reply.notFound("Pago no encontrado");
      }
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
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request, reply) => {
      const pagosDelPedido = await pagosRepository.getByOrder(
        request.params.id_pedido,
      );
      const numeroPago =
        pagosDelPedido.reduce(
          (max, pago) => Math.max(max, pago.numero_pago),
          0,
        ) + 1;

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
      summary: "Actualizar un pago de un pedido",
      params: PagoParams,
      body: PagoUpdate,
      response: {
        200: Pago,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request, reply) => {
      const { id_pedido, numero_pago } = request.params;
      const actualizado = await pagosRepository.update(
        id_pedido,
        numero_pago,
        request.body,
      );
      if (!actualizado) {
        return reply.notFound("Pago no encontrado");
      }
      return actualizado;
    },
  });

  fastify.patch("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Editar parcialmente un pago",
      params: PagoParams,
      body: PagoUpdate,
      response: {
        200: Pago,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request, reply) => {
      const { id_pedido, numero_pago } = request.params;
      const actualizado = await pagosRepository.update(
        id_pedido,
        numero_pago,
        request.body,
      );
      if (!actualizado) {
        return reply.notFound("Pago no encontrado");
      }
      return actualizado;
    },
  });

  fastify.delete("/:id_pedido/:numero_pago", {
    schema: {
      tags: ["pagos"],
      summary: "Eliminar un pago de un pedido",
      params: PagoParams,
      response: {
        204: Type.Null(),
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async (request, reply) => {
      const { id_pedido, numero_pago } = request.params;
      const eliminado = await pagosRepository.delete(id_pedido, numero_pago);
      if (!eliminado) {
        return reply.notFound("Pago no encontrado");
      }
      return reply.code(204).send(null);
    },
  });
};

export default pagos;