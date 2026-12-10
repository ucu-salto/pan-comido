import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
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
};

export default pedidosClientes;
