import { type FastifyPluginAsync } from "fastify";
import type { IngredienteInput } from "../../models/ingredientes-models.ts";
import { ingredientesRepository } from "../../repositories/ingredientes-repository.ts";

interface ParamsIngrediente {
  id_ingrediente: string;
}

const ingredientes: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async function (request, reply) {
    return await ingredientesRepository.getAll();
  });

  fastify.get<{ Params: ParamsIngrediente }>(
    "/:id_ingrediente",
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.getById(
        Number(request.params.id_ingrediente),
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  );

  fastify.post<{ Body: IngredienteInput }>("/", async function (request, reply) {
    const ingrediente = await ingredientesRepository.create(request.body);
    return reply.code(201).send(ingrediente);
  });

  fastify.put<{ Params: ParamsIngrediente; Body: IngredienteInput }>(
    "/:id_ingrediente",
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.update(
        Number(request.params.id_ingrediente),
        request.body,
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return ingrediente;
    },
  );

  fastify.delete<{ Params: ParamsIngrediente }>(
    "/:id_ingrediente",
    async function (request, reply) {
      const ingrediente = await ingredientesRepository.delete(
        Number(request.params.id_ingrediente),
      );
      if (!ingrediente) return reply.notFound("Ingrediente no encontrado");
      return reply.code(204).send();
    },
  );
};

export default ingredientes;
