import {
  type FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import {
  IngredienteInputSchema,
  IngredienteSchema,
  ParamsIngredienteSchema,
} from "../../models/ingredientes-models.ts";
import { ingredientesRepository } from "../../repositories/ingredientes-repository.ts";

// Código de PostgreSQL cuando se viola una clave foránea
const FK_VIOLATION = "23503";

const ingredientes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/", {
    schema: {
      tags: ["ingredientes"],
      summary: "Listar ingredientes",
      response: { 200: Type.Array(IngredienteSchema) },
    },
    handler: async function (request, reply) {
      return await ingredientesRepository.getAll();
    },
  });

  fastify.get("/:id_ingrediente", {
    schema: {
      tags: ["ingredientes"],
      summary: "Obtener un ingrediente",
      params: ParamsIngredienteSchema,
      response: { 200: IngredienteSchema },
    },
    handler: async function (request, reply) {
      const ingrediente = await ingredientesRepository.getById(
        request.params.id_ingrediente,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  });

  fastify.post("/", {
    schema: {
      tags: ["ingredientes"],
      summary: "Crear un ingrediente",
      body: IngredienteInputSchema,
      response: { 201: IngredienteSchema },
    },
    handler: async function (request, reply) {
      const ingrediente = await ingredientesRepository.create(request.body);
      return reply.code(201).send(ingrediente);
    },
  });

  fastify.put("/:id_ingrediente", {
    schema: {
      tags: ["ingredientes"],
      summary: "Modificar un ingrediente",
      params: ParamsIngredienteSchema,
      body: IngredienteInputSchema,
      response: { 200: IngredienteSchema },
    },
    handler: async function (request, reply) {
      const ingrediente = await ingredientesRepository.update(
        request.params.id_ingrediente,
        request.body,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  });

  fastify.delete("/:id_ingrediente", {
    schema: {
      tags: ["ingredientes"],
      summary: "Eliminar un ingrediente",
      params: ParamsIngredienteSchema,
      response: { 204: Type.Null() },
    },
    handler: async function (request, reply) {
      try {
        const eliminado = await ingredientesRepository.delete(
          request.params.id_ingrediente,
        );
        if (!eliminado) return reply.notFound("Ingrediente no encontrado");
        return reply.code(204).send(null);
      } catch (error) {
        if ((error as { code?: string }).code === FK_VIOLATION) {
          return reply.conflict(
            "No se puede eliminar: el ingrediente se usa en uno o más productos",
          );
        }
        throw error;
      }
    },
  });
};

export default ingredientes;
