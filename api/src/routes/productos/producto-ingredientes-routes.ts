import {
  type FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import {
  ProductoIdParamsSchema,
  ProductoIngredienteDetalleSchema,
  ProductoIngredienteInputSchema,
  ProductoIngredienteParamsSchema,
  ProductoIngredienteSchema,
  ProductoIngredienteUpdateSchema,
} from "../../models/producto-ingredientes-model.ts";
import { productoIngredientesRepository } from "../../repositories/producto-ingredientes-repository.ts";
import { productosRepository } from "../../repositories/productos-repository.ts";

// Código de PostgreSQL cuando se viola una clave foránea
const FK_VIOLATION = "23503";

const productoIngredientes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/:id_producto/ingredientes", {
    schema: {
      tags: ["productos"],
      summary: "Listar los ingredientes de un producto",
      params: ProductoIdParamsSchema,
      response: { 200: Type.Array(ProductoIngredienteDetalleSchema) },
    },
    handler: async function (request, reply) {
      const producto = await productosRepository.getById(
        request.params.id_producto,
      );
      if (!producto) return reply.notFound("Producto no encontrado");

      return await productoIngredientesRepository.getByProducto(
        request.params.id_producto,
      );
    },
  });

  fastify.post("/:id_producto/ingredientes", {
    schema: {
      tags: ["productos"],
      summary: "Agregar un ingrediente a un producto",
      params: ProductoIdParamsSchema,
      body: ProductoIngredienteInputSchema,
      response: { 201: ProductoIngredienteSchema },
    },
    handler: async function (request, reply) {
      const { id_producto } = request.params;
      const { id_ingrediente } = request.body;

      const producto = await productosRepository.getById(id_producto);
      if (!producto) return reply.notFound("Producto no encontrado");

      const existente = await productoIngredientesRepository.getByIds(
        id_producto,
        id_ingrediente,
      );
      if (existente) {
        return reply.conflict(
          "El ingrediente ya está asociado al producto",
        );
      }

      try {
        const relacion = await productoIngredientesRepository.create(
          id_producto,
          request.body,
        );
        return reply.code(201).send(relacion);
      } catch (error) {
        if ((error as { code?: string }).code === FK_VIOLATION) {
          return reply.notFound("Ingrediente no encontrado");
        }
        throw error;
      }
    },
  });

  fastify.put("/:id_producto/ingredientes/:id_ingrediente", {
    schema: {
      tags: ["productos"],
      summary: "Modificar la cantidad de un ingrediente de un producto",
      params: ProductoIngredienteParamsSchema,
      body: ProductoIngredienteUpdateSchema,
      response: { 200: ProductoIngredienteSchema },
    },
    handler: async function (request, reply) {
      const relacion = await productoIngredientesRepository.update(
        request.params.id_producto,
        request.params.id_ingrediente,
        request.body.cantidad,
      );
      if (!relacion) {
        return reply.notFound(
          "El ingrediente no está asociado al producto",
        );
      }
      return relacion;
    },
  });

  fastify.delete("/:id_producto/ingredientes/:id_ingrediente", {
    schema: {
      tags: ["productos"],
      summary: "Quitar un ingrediente de un producto",
      params: ProductoIngredienteParamsSchema,
      response: { 204: Type.Null() },
    },
    handler: async function (request, reply) {
      const eliminado = await productoIngredientesRepository.delete(
        request.params.id_producto,
        request.params.id_ingrediente,
      );
      if (!eliminado) {
        return reply.notFound(
          "El ingrediente no está asociado al producto",
        );
      }
      return reply.code(204).send(null);
    },
  });
};

export default productoIngredientes;
