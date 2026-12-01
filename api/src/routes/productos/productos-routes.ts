import { type FastifyPluginAsync } from "fastify";
import type { ProductoInput } from "../../models/producto-model.ts";
import { productosRepository } from "../../repositories/productos-repository.ts";
/*
interface ParamsProducto {
  id_producto: string;
}*/

const productos: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async function (request, reply) {
    return await productosRepository.getAll();
  });

  /*fastify.get<{ Params: ParamsProducto }>(
    "/:id_producto",
    async function (request, reply) {
      const producto = await productosRepository.getById(
        Number(request.params.id_producto),
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  );*/

  fastify.post<{ Body: ProductoInput }>("/", async function (request, reply) {
    const producto = await productosRepository.create(request.body);
    return reply.code(201).send(producto);
  });
  /*
  fastify.put<{ Params: ParamsProducto; Body: ProductoInput }>(
    "/:id_producto",
    async function (request, reply) {
      const producto = await productosRepository.update(
        Number(request.params.id_producto),
        request.body,
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  );

  fastify.delete<{ Params: ParamsProducto }>(
    "/:id_producto",
    async function (request, reply) {
      const producto = await productosRepository.delete(
        Number(request.params.id_producto),
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return reply.code(204).send();
    },
  );*/
};

export default productos;
