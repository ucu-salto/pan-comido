import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import { Producto } from "../../models/producto-model.ts";
import { productosRepository } from "../../repositories/productos-repository.ts";

const productos: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/", {
    schema: {
      tags: ["productos"],
      summary: "Obtener todos los productos",
      response: {
        200: Type.Array(Producto),
      },
    },
    handler: async function (request, reply) {
      return await productosRepository.getAll();
    },
  });

  fastify.get("/:id_producto", {
    schema: {
      tags: ["productos"],
      summary: "Obtener un producto por su id",
      params: Type.Object({
        id_producto: Type.Integer(),
      }),
      response: {
        200: Producto,
      },
    },
    handler: async function (request, reply) {
      const producto = await productosRepository.getById(
        request.params.id_producto,
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  });
};

export default productos;
