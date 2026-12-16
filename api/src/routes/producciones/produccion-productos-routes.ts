import {
  type FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import { produccionesRepository } from "../../repositories/producciones-repository.ts";
import { produccionPedidosRepository } from "../../repositories/produccion-pedidos-repository.ts";
import { Producto as ProductoSchema } from "../../models/producto-model.ts";

const produccion_productos: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/:id_produccion/productos-activos", {
    schema: {
      tags: ["producciones"],
      summary: "Listar productos disponibles para pedidos de una producción",
      params: Type.Object({
        id_produccion: Type.Integer(),
      }),
      response: {
        200: Type.Array(ProductoSchema),
      },
    },
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        request.params.id_produccion,
      );

      if (!produccion) {
        return reply.notFound("Producción no encontrada");
      }

      return await produccionPedidosRepository.getProductosDisponibles(
        request.params.id_produccion,
      );
    },
  });

  fastify.patch("/:id_produccion/productos/:id_producto/elaborado", {
    schema: {
      tags: ["producciones"],
      summary: "Marcar como elaborado un producto asociado a una producción",
      params: Type.Object({
        id_produccion: Type.Integer(),
        id_producto: Type.Integer(),
      }),
      response: { 204: Type.Null() },
    },
    handler: async function (request, reply) {
      try {
        const actualizado = await produccionPedidosRepository.marcarElaborado(
          request.params.id_produccion,
          request.params.id_producto,
        );
        if (!actualizado)
          return reply.notFound("Producto no asociado a la producción");
        return reply.code(204).send(null);
      } catch (error: any) {
        if (error.status) {
          return reply.code(error.status).send({ message: error.message });
        }
        throw error;
      }
    },
  });
};

export default produccion_productos;
