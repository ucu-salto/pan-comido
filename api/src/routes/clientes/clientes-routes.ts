import { Type } from "typebox";
import { type FastifyPluginAsync } from "fastify";
import {
  Cliente as ClienteSchema,
  type Cliente,
} from "../../models/clientes-model.ts";
import { clienteRepository } from "../../repositories/cliente-repo.ts";

interface ParamsCliente {
  id: Number;
}

const paramsClienteSchema = Type.Object({
  id: Type.Number({ pattern: "^[1-9]\\d*$" }),
});

const clientesRoutes: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get("/", { schema: { tags: ["clientes"] } }, async function () {
    return clienteRepository.getAll();
  });

  fastify.get<{ Params: ParamsCliente }>(
    "/:id",
    { schema: { params: paramsClienteSchema, tags: ["clientes"] } },
    async function (request, reply) {
      const cliente = await clienteRepository.getById(
        Number(request.params.id),
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  );

  fastify.post<{ Body: Cliente }>(
    "/",
    { schema: { body: ClienteSchema, tags: ["clientes"] } },
    async function (request, reply) {
      const cliente = await clienteRepository.create(request.body);
      return reply.code(201).send(cliente);
    },
  );

  fastify.put<{ Params: ParamsCliente; Body: Partial<Cliente> }>(
    "/:id",
    {
      schema: {
        params: paramsClienteSchema,
        body: Type.Partial(ClienteSchema),
        tags: ["clientes"],
      },
    },
    async function (request, reply) {
      const cliente = await clienteRepository.update(
        Number(request.params.id),
        request.body,
      );
      if (!cliente) return reply.notFound("Cliente no encontrado");
      return cliente;
    },
  );

  fastify.delete<{ Params: ParamsCliente }>(
    "/:id",
    { schema: { params: paramsClienteSchema, tags: ["clientes"] } },
    async function (request, reply) {
      const eliminado = await clienteRepository.delete(
        Number(request.params.id),
      );
      if (!eliminado) return reply.notFound("Cliente no encontrado");
      return reply.code(204).send();
    },
  );
};

export default clientesRoutes;
