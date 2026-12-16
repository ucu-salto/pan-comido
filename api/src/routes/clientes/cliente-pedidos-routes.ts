import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import { Pago, PagoInput } from "../../models/pagos-model.ts";
import { Pedido } from "../../models/pedido-model.ts";
import {
  PagoClienteError,
  pagosRepository,
} from "../../repositories/pagos-repository.ts";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";

const pedidosClientes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    "/:id_cliente/pedidos",
    {
      schema: {
        tags: ["clientes"],
        summary: "Obtener pedidos de un cliente",
        params: Type.Object({
          id_cliente: Type.Integer(),
        }),
        response: {
          200: Type.Array(Type.Any()),
        },
      },
    },
    async (request, reply) => {
      const pedidos = await pedidosRepository.getByIdCliente(
        request.params.id_cliente,
      );

      return reply.send(pedidos);
    },
  );

  // "Ver" un pedido del cliente: devuelve el detalle solo si el pedido es de ese cliente.
  fastify.get(
    "/:id_cliente/pedidos/:id_pedido",
    {
      schema: {
        tags: ["clientes"],
        summary: "Obtener el detalle de un pedido de un cliente",
        params: Type.Object({
          id_cliente: Type.Integer(),
          id_pedido: Type.Integer(),
        }),
        response: {
          200: Pedido,
        },
      },
    },
    async (request, reply) => {
      const pedido = await pedidosRepository.getById(request.params.id_pedido);

      if (!pedido || pedido.id_cliente !== request.params.id_cliente) {
        return reply.notFound("Pedido no encontrado para el cliente");
      }

      return pedido;
    },
  );

  fastify.post(
    "/:id_cliente/pagos",
    {
      schema: {
        tags: ["clientes"],
        summary: "Registrar un pago aplicado a los pedidos de un cliente",
        params: Type.Object({
          id_cliente: Type.Integer(),
        }),
        body: PagoInput,
        response: {
          201: Type.Array(Pago),
        },
      },
      preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    },
    async (request, reply) => {
      try {
        const pagos = await pagosRepository.createByCliente(
          request.params.id_cliente,
          request.body,
          {
            fecha: new Date().toISOString(),
            id_usuario: request.body.id_usuario,
          },
        );
        return reply.code(201).send(pagos);
      } catch (error) {
        if (error instanceof PagoClienteError) {
          return reply.badRequest(error.message);
        }
        throw error;
      }
    },
  );
};

export default pedidosClientes;
