import {
  ClienteInput,
  ClienteUpdate,
  paramsClienteSchema,
} from "../../models/clientes-model.ts";
import { clienteRepository } from "../../repositories/cliente-repo.ts";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";

const clientesRoutes: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.get("/", { schema: { tags: ["clientes"] } }, async function () {
    return clienteRepository.getAll();
  });
  fastify.get(
    "/:id_cliente",
    { schema: { params: paramsClienteSchema, tags: ["clientes"] } },
    async function (request, reply) {
      const cliente = await clienteRepository.getById(
        request.params.id_cliente,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  );

  fastify.post(
    "/",
    { schema: { body: ClienteInput, tags: ["clientes"] } },
    async function (request, reply) {
      const cliente = await clienteRepository.create(request.body);
      return reply.code(201).send(cliente);
    },
  );

  fastify.put(
    "/:id_cliente",
    {
      schema: {
        params: paramsClienteSchema,
        body: ClienteUpdate,
        tags: ["clientes"],
      },
    },
    async function (request, reply) {
      const cliente = await clienteRepository.update(
        request.params.id_cliente,
        request.body,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  );

  fastify.delete(
    "/:id_cliente",
    { schema: { params: paramsClienteSchema, tags: ["clientes"] } },
    async function (request, reply) {
      const eliminado = await clienteRepository.delete(
        request.params.id_cliente,
      );
      if (!eliminado) return reply.notFound("Cliente no encontrado");
      return reply.code(204).send();
    },
  );
};

export default clientesRoutes;
