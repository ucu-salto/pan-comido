import { type FastifyPluginAsyncTypebox, Type } from "@fastify/type-provider-typebox";
import { IngredienteSchema, IngredienteInputSchema, ParamsIngredienteSchema } from "../../models/ingredientes-models.ts";
import { ingredientesRepository } from "../../repositories/ingredientes-repository.ts";

const ingredientes: FastifyPluginAsyncTypebox = async (fastify, opts): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        tags: ["ingredientes"],
        summary: "Listar ingredientes",
        response: { 200: Type.Array(IngredienteSchema) },
      },
    },
    async function (request, reply) {
      return await ingredientesRepository.getAll();
    },
  );

  fastify.get(
    "/:id_ingrediente",
    {
      schema: {
        tags: ["ingredientes"],
        summary: "Obtener un ingrediente",
        params: ParamsIngredienteSchema,
        response: { 200: IngredienteSchema },
      },
    },
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.getById(
        request.params.id_ingrediente,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  );

  fastify.post(
    "/",
    {
      schema: {
        tags: ["ingredientes"],
        summary: "Crear un ingrediente",
        body: IngredienteInputSchema,
        response: { 201: IngredienteSchema },
      },
    },
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.create(request.body);
      return reply.code(201).send(ingrediente);
    },
  );

  fastify.put(
    "/:id_ingrediente",
    {
      schema: {
        tags: ["ingredientes"],
        summary: "Modificar un ingrediente",
        params: ParamsIngredienteSchema,
        body: IngredienteInputSchema,
        response: { 200: IngredienteSchema },
      },
    },
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.update(
        request.params.id_ingrediente,
        request.body,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  );

  fastify.delete(
    "/:id_ingrediente",
    {
      schema: {
        tags: ["ingredientes"],
        summary: "Borrar un ingrediente",
        params: ParamsIngredienteSchema,
        response: { 204: Type.Null() },
      },
    },
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.delete(
        request.params.id_ingrediente,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return reply.code(204).send(null);
    },
  );
};

export default ingredientes;
