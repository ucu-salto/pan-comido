import { type FastifyPluginAsync } from "fastify";
import type { ProduccionInput } from "../../models/produccion-model.ts";
import { produccionesRepository } from "../../repositories/producciones-repository.ts";

interface ParamsProduccion {
  id_produccion: string;
}

const producciones: FastifyPluginAsync = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/", async function (request, reply) {
    return await produccionesRepository.getAll();
  });

  fastify.get<{ Params: ParamsProduccion }>(
    "/:id_produccion",
    async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        Number(request.params.id_produccion),
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return produccion;
    },
  );

  fastify.post<{ Body: ProduccionInput }>("/", async function (request, reply) {
    const produccion = await produccionesRepository.create(request.body);
    return reply.code(201).send(produccion);
  });

  fastify.put<{ Params: ParamsProduccion; Body: Partial<ProduccionInput> }>(
    "/:id_produccion",
    async function (request, reply) {
      const produccion = await produccionesRepository.update(
        Number(request.params.id_produccion),
        request.body,
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return produccion;
    },
  );

  fastify.delete<{ Params: ParamsProduccion }>(
    "/:id_produccion",
    async function (request, reply) {
      const produccion = await produccionesRepository.delete(
        Number(request.params.id_produccion),
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return reply.code(204).send();
    },
  );
};

export default producciones;
