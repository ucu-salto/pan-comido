import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { FastifyReply } from "fastify";
import Type from "typebox";
import {
  Deudor,
  FiltroDeuda,
  Pago,
  PagoInput,
} from "../../models/pagos-model.ts";
import type { Usuario } from "../../models/usuarios-models.ts";
import {
  PagoRepositoryError,
  pagosRepository,
} from "../../repositories/pagos-repository.ts";

declare module "fastify" {
  interface FastifyRequest {
    user?: Pick<Usuario, "id_usuario" | "rol">;
  }
}

const PedidoParams = Type.Object({
  id_pedido: Type.Integer({ minimum: 1 }),
});

const SaldoPendiente = Type.Object({
  id_pedido: Type.Integer(),
  saldo_pendiente: Type.Number(),
});

function responderErrorPago(error: unknown, reply: FastifyReply) {
  if (!(error instanceof PagoRepositoryError)) {
    throw error;
  }

  switch (error.code) {
    case "PEDIDO_NO_ENCONTRADO":
      return reply.notFound(error.message);
    case "USUARIO_NO_AUTORIZADO":
      return reply.forbidden(error.message);
    case "SALDO_INSUFICIENTE":
      return reply.conflict(error.message);
    case "IMPORTE_INVALIDO":
    case "FILTRO_INVALIDO":
      return reply.badRequest(error.message);
  }
}

const pagos: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.addHook("preHandler", async (request, reply) => {
    const usuario = request.user;
    if (!usuario) {
      return reply.unauthorized("Autenticación requerida");
    }
    if (!pagosRepository.tienePermisoGestionPagos(usuario)) {
      return reply.forbidden("No tiene permiso para gestionar pagos");
    }
  });

  fastify.get("/deudores", {
    schema: {
      tags: ["pagos"],
      summary: "Consultar pedidos con saldo pendiente",
      querystring: FiltroDeuda,
      response: {
        200: Type.Array(Deudor),
      },
    },
    handler: async (request, reply) => {
      try {
        return await pagosRepository.consultarDeudores(request.query);
      } catch (error) {
        return responderErrorPago(error, reply);
      }
    },
  });

  fastify.get("/:id_pedido/saldo", {
    schema: {
      tags: ["pagos"],
      summary: "Calcular saldo pendiente de un pedido",
      params: PedidoParams,
      response: {
        200: SaldoPendiente,
      },
    },
    handler: async (request, reply) => {
      const saldo = await pagosRepository.calcularSaldoPendiente(
        request.params.id_pedido,
      );
      if (saldo === null) {
        return reply.notFound("Pedido no encontrado");
      }
      return {
        id_pedido: request.params.id_pedido,
        saldo_pendiente: saldo,
      };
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
    handler: async (request, reply) => {
      const pagosDelPedido = await pagosRepository.obtenerPagosPorPedido(
        request.params.id_pedido,
      );
      if (pagosDelPedido === null) {
        return reply.notFound("Pedido no encontrado");
      }
      return pagosDelPedido;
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

      try {
        const pago = await pagosRepository.create(
          request.params.id_pedido,
          request.body,
          usuario,
        );
        return reply.code(201).send(pago);
      } catch (error) {
        return responderErrorPago(error, reply);
      }
    },
  });
};

export default pagos;
