import {
  type FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";
import { ProduccionPedidoProductoSchema } from "../../models/produccion-pedido-model.ts";
import { produccionesRepository } from "../../repositories/producciones-repository.ts";
import { produccionPedidosRepository } from "../../repositories/produccion-pedidos-repository.ts";

const producciones_pedidos: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/:id_produccion/pedidos/:id_pedido", {
    schema: {
      tags: ["producciones"],
      summary: "Obtener el detalle de un pedido de una producción",
      params: Type.Object({
        id_produccion: Type.Integer(),
        id_pedido: Type.Integer(),
      }),
    },
    handler: async function (request, reply) {
      const id_produccion = Number(request.params.id_produccion);
      const id_pedido = Number(request.params.id_pedido);
      const pedido = await pedidosRepository.getById(id_pedido);

      if (!pedido || Number(pedido.id_produccion) !== id_produccion) {
        return reply.notFound("Pedido no encontrado en la producción");
      }

      return pedido;
    },
  });

  fastify.get("/:id_produccion/pedidos-productos", {
    schema: {
      tags: ["producciones"],
      summary: "Listar los productos de cada pedido de una producción",
      params: Type.Object({
        id_produccion: Type.Integer(),
      }),
      response: {
        200: Type.Array(ProduccionPedidoProductoSchema),
      },
    },
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        request.params.id_produccion,
      );

      if (!produccion) {
        return reply.notFound("Producción no encontrada");
      }

      return await produccionPedidosRepository.getPedidosProductos(
        request.params.id_produccion,
      );
    },
  });

  fastify.patch("/:id_produccion/pedidos/:id_pedido/productos", {
    schema: {
      tags: ["producciones"],
      summary: "Marcar un producto del pedido como envasado",
      params: Type.Object({
        id_produccion: Type.Integer(),
        id_pedido: Type.Integer(),
      }),
      body: Type.Object({
        id_producto: Type.Integer(),
        envasado: Type.Boolean(),
      }),
      response: {
        200: Type.Object({
          actualizado: Type.Boolean(),
        }),
      },
    },
    handler: async function (request, reply) {
      try {
        const actualizado = await produccionPedidosRepository.marcarEnvasado(
          request.params.id_produccion,
          request.params.id_pedido,
          request.body.id_producto,
          request.body.envasado,
        );

        if (!actualizado) {
          return reply.notFound("No se encontró el producto en el pedido");
        }
        return reply.send({ actualizado });
      } catch (error: any) {
        if (error.status) {
          return reply.code(error.status).send({ message: error.message });
        }
        throw error;
      }
    },
  });
};

export default producciones_pedidos;
