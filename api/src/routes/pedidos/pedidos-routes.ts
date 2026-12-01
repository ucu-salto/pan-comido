import { type FastifyPluginAsync } from "fastify";
import type { PedidoInput } from "../../models/pedido-model.ts";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";

//interface ParamsPedido {
//  id_pedido: string;
//}

const pedidos: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async function (request, reply) {
    return await pedidosRepository.getAll();
  });

  /*fastify.get<{ Params: ParamsPedido }>(
    "/:id_pedido",
    async function (request, reply) {
      const pedido = await pedidosRepository.getById(
        Number(request.params.id_pedido),
      );
      if (!pedido) return reply.notFound("Pedido no encontrado");
      return pedido;
    },
  );*/

  fastify.post<{ Body: PedidoInput }>("/", async function (request, reply) {
    const pedido = await pedidosRepository.create(request.body);
    return reply.code(201).send(pedido);
  });

  /*fastify.put<{ Params: ParamsPedido; Body: PedidoInput }>(
    "/:id_pedido",
    async function (request, reply) {
      const pedido = await pedidosRepository.update(
        Number(request.params.id_pedido),
        request.body,
      );
      if (!pedido) return reply.notFound("Pedido no encontrado");
      return pedido;
    },
  );

  fastify.delete<{ Params: ParamsPedido }>(
    "/:id_pedido",
    async function (request, reply) {
      const pedido = await pedidosRepository.delete(
        Number(request.params.id_pedido),
      );
      if (!pedido) return reply.notFound("Pedido no encontrado");
      return reply.code(204).send();
    },
  );*/
};

export default pedidos;
