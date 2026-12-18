import {
  type FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import {
  ProduccionIngredienteSchema,
  ProduccionInputSchema,
  ProduccionParamsSchema,
  ProduccionProductoSchema,
  ProduccionQuerySchema,
  ProduccionSchema,
  ProduccionUpdateSchema,
} from "../../models/produccion-model.ts";
import { produccionesRepository } from "../../repositories/producciones-repository.ts";

const producciones: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/", {
    schema: {
      tags: ["producciones"],
      summary: "Listar producciones, opcionalmente filtradas por fecha",
      querystring: ProduccionQuerySchema,
      response: { 200: Type.Array(ProduccionSchema) },
    },
    handler: async function (request, reply) {
      return await produccionesRepository.getAll(request.query.filtro);
    },
  });

  fastify.get("/actuales", {
    schema: {
      tags: ["producciones"],
      summary: "Listar las producciones del día actual",
      response: { 200: Type.Array(ProduccionSchema) },
    },
    handler: async function (request, reply) {
      return await produccionesRepository.getActuales();
    },
  });

  fastify.get("/:id_produccion", {
    schema: {
      tags: ["producciones"],
      summary: "Obtener una producción",
      params: ProduccionParamsSchema,
      response: { 200: ProduccionSchema },
    },
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        request.params.id_produccion,
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return produccion;
    },
  });

  fastify.get("/:id_produccion/productos", {
    schema: {
      tags: ["producciones"],
      summary: "Listar los productos pedidos para una producción",
      params: ProduccionParamsSchema,
      response: { 200: Type.Array(ProduccionProductoSchema) },
    },
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        request.params.id_produccion,
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return await produccionesRepository.getProductos(
        request.params.id_produccion,
      );
    },
  });

  fastify.get("/:id_produccion/ingredientes", {
    schema: {
      tags: ["producciones"],
      summary: "Listar los ingredientes necesarios para una producción",
      params: ProduccionParamsSchema,
      response: { 200: Type.Array(ProduccionIngredienteSchema) },
    },
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.getById(
        request.params.id_produccion,
      );
      if (!produccion) return reply.notFound("Producción no encontrada");
      return await produccionesRepository.getIngredientes(
        request.params.id_produccion,
      );
    },
  });

  fastify.post("/", {
    schema: {
      tags: ["producciones"],
      summary: "Crear una producción",
      body: ProduccionInputSchema,
      response: { 201: ProduccionSchema },
    },
    // Solo ADMIN.
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const produccion = await produccionesRepository.create(request.body);
      return reply.code(201).send(produccion);
    },
  });

  fastify.put("/:id_produccion", {
    schema: {
      tags: ["producciones"],
      summary: "Modificar una producción",
      params: ProduccionParamsSchema,
      body: ProduccionUpdateSchema,
      response: { 200: ProduccionSchema },
    },
    // Solo ADMIN.
    preHandler: fastify.tieneRol(["ADMIN", "PANADERO"]), //FIXME: Panadero no debería editar la producción, pero falta una ruta patch aparte solo para iniciar.
    handler: async function (request, reply) {
      try {
        const produccion = await produccionesRepository.update(
          request.params.id_produccion,
          request.body,
        );
        if (!produccion) return reply.notFound("Producción no encontrada");
        return produccion;
      } catch (error: any) {
        if (error.status) {
          return reply.code(error.status).send({ message: error.message });
        }
        throw error;
      }
    },
  });

  fastify.delete("/:id_produccion", {
    schema: {
      tags: ["producciones"],
      summary: "Eliminar una producción",
      params: ProduccionParamsSchema,
      response: { 204: Type.Null() },
    },
    // Solo ADMIN.
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      try {
        const eliminada = await produccionesRepository.delete(
          request.params.id_produccion,
        );
        if (!eliminada) return reply.notFound("Producción no encontrada");
        return reply.code(204).send(null);
      } catch (error: any) {
        // FK: hay pedidos asociados a la producción.
        if (error?.code === "23503") {
          return reply.conflict(
            "No se puede eliminar la producción porque tiene pedidos asociados",
          );
        }
        throw error;
      }
    },
  });
};

export default producciones;
