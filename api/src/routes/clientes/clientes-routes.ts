import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import {
  Cliente,
  ClienteCrearInput,
  ClienteInput,
  ClienteUpdate,
} from "../../models/clientes-model.ts";
import { clientesRepository } from "../../repositories/cliente-repo.ts";

const clientes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get("/", {
    schema: {
      tags: ["clientes"],
      summary: "Obtener todos los clientes",
      response: {
        200: Type.Array(Cliente),
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION"]),
    handler: async function (request, reply) {
      return await clientesRepository.getAll();
    },
  });

  fastify.get("/:id_cliente", {
    schema: {
      tags: ["clientes"],
      summary: "Obtener un cliente por su id",
      params: Type.Object({
        id_cliente: Type.Integer(),
      }),
      response: {
        200: Cliente,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN", "RECEPCION", "CLIENTE"]),
    handler: async function (request, reply) {
      // El cliente solo puede ver sus propios datos
      if (
        request.user.rol === "CLIENTE" &&
        request.user.id_usuario !== request.params.id_cliente
      ) {
        return reply.forbidden("No tenés permiso para esta acción");
      }
      const cliente = await clientesRepository.getById(
        request.params.id_cliente,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  });

  fastify.post("/", {
    schema: {
      tags: ["clientes"],
      summary: "Crear un cliente",
      body: ClienteCrearInput,
      response: {
        201: Cliente,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const { password, ...datos } = request.body;
      const cliente = await clientesRepository.create(datos, password);
      return reply.code(201).send(cliente);
    },
  });

  fastify.put("/:id_cliente", {
    schema: {
      tags: ["clientes"],
      summary: "Modificar un cliente completo",
      params: Type.Object({
        id_cliente: Type.Integer(),
      }),
      body: ClienteInput,
      response: {
        200: Cliente,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const cliente = await clientesRepository.update(
        request.params.id_cliente,
        request.body,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  });

  fastify.patch("/:id_cliente", {
    schema: {
      tags: ["clientes"],
      summary: "Editar un cliente",
      params: Type.Object({
        id_cliente: Type.Integer(),
      }),
      body: ClienteUpdate,
      response: {
        200: Cliente,
      },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const cliente = await clientesRepository.update(
        request.params.id_cliente,
        request.body,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  });

  fastify.delete("/:id_cliente", {
    schema: {
      tags: ["clientes"],
      summary: "Desactivar un cliente",
      params: Type.Object({
        id_cliente: Type.Integer(),
      }),
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request, reply) {
      const desactivado = await clientesRepository.delete(
        request.params.id_cliente,
      );
      if (!desactivado) return reply.notFound("Cliente no encontrado");
      return reply.code(204).send();
    },
  });
};

export default clientes;
