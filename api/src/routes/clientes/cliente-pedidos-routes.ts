import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import { Pedido } from "../../models/pedido-model.ts";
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
};

export default pedidosClientes;
