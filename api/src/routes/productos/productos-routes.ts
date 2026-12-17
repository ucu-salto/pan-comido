import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import { Producto, ProductoInput } from "../../models/producto-model.ts";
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
    preHandler: fastify.tieneRol(["ADMIN", "PANADERO", "RECEPCION", "CLIENTE"]),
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
    preHandler: fastify.tieneRol(["ADMIN", "PANADERO", "RECEPCION", "CLIENTE"]),
    handler: async function (request, reply) {
      const producto = await productosRepository.getById(
        request.params.id_producto,
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  });

  fastify.post("/", {
    schema: {
      tags: ["productos"],
      summary: "Crear un producto",
      body: ProductoInput,
      response: {
        201: Producto,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const producto = await productosRepository.create(request.body);
      return reply.code(201).send(producto);
    },
  });

  fastify.put("/:id_producto", {
    schema: {
      tags: ["productos"],
      summary: "Modificar un producto",
      params: Type.Object({
        id_producto: Type.Integer(),
      }),
      body: ProductoInput,
      response: {
        200: Producto,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const producto = await productosRepository.update(
        request.params.id_producto,
        request.body,
      );
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  });

  fastify.patch("/:id_producto", {
    schema: {
      tags: ["productos"],
      summary: "Activar o desactivar un producto",
      params: Type.Object({
        id_producto: Type.Integer(),
      }),
      body: Type.Object({
        activo: Type.Boolean(),
      }),
      response: {
        200: Producto,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const producto = request.body.activo
        ? await productosRepository.activate(request.params.id_producto)
        : await productosRepository.deactivate(request.params.id_producto);
      if (!producto) return reply.notFound("Producto no encontrado");
      return producto;
    },
  });

  fastify.delete("/:id_producto", {
    schema: {
      tags: ["productos"],
      summary: "Eliminar un producto que no esté en uso",
      params: Type.Object({
        id_producto: Type.Integer(),
      }),
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const borrado = await productosRepository.delete(
        request.params.id_producto,
      );
      if (!borrado) return reply.notFound("Producto no encontrado");
      return reply.code(204).send();
    },
  });
};

export default productos;
