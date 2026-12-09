import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import Type from "typebox";
import {
  Cliente,
  ClienteInput,
  ClienteUpdate,
} from "../../models/clientes-model.ts";
import {
  Pedido,
  PedidoCliente,
  PedidoClienteInput,
} from "../../models/pedido-model.ts";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";
import { clientesRepository } from "../../repositories/cliente-repo.ts";


const clientes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  // HU-07: el cliente ve y corrige sus pedidos. Solo puede operar sobre su propio id_cliente.
  const params = Type.Object({ id_cliente: Type.Integer() });
  const paramsPedido = Type.Object({
    id_cliente: Type.Integer(),
    id_pedido: Type.Integer(),
  });
  const soloElPropioCliente = [
    fastify.authenticate,
    fastify.verificarRol(["CLIENTE"]),
    async function (request: any, reply: any) {
      if (request.user.id_usuario !== Number(request.params.id_cliente)) {
        return reply.forbidden("No podés ver ni modificar pedidos de otro cliente");
      }
    },
  ];

  function responderErrorPedido(error: any, reply: any) {
    if (error.status) {
      return reply.code(error.status).send({ message: error.message });
    }
    throw error;
  }

  fastify.get("/:id_cliente/pedidos", {
    onRequest: soloElPropioCliente,
    schema: {
      tags: ["clientes"],
      summary: "Pedidos del cliente de los ultimos 30 dias",
      params,
      response: { 200: Type.Array(PedidoCliente) },
    },
    handler: async function (request) {
      return await pedidosRepository.getDelCliente(request.params.id_cliente);
    },
  });

  fastify.put("/:id_cliente/pedidos/:id_pedido", {
    onRequest: soloElPropioCliente,
    schema: {
      tags: ["clientes"],
      summary: "Editar un pedido del cliente (solo si esta INGRESADO)",
      params: paramsPedido,
      body: PedidoClienteInput,
      response: { 200: Pedido },
    },
    handler: async function (request, reply) {
      try {
        return await pedidosRepository.updateDelCliente(
          request.params.id_pedido,
          request.params.id_cliente,
          request.body,
        );
      } catch (error: any) {
        return responderErrorPedido(error, reply);
      }
    },
  });

  fastify.post("/:id_cliente/pedidos/:id_pedido/cancelar", {
    onRequest: soloElPropioCliente,
    schema: {
      tags: ["clientes"],
      summary: "Cancelar un pedido del cliente (solo si esta INGRESADO)",
      params: paramsPedido,
      response: { 200: Pedido },
    },
    handler: async function (request, reply) {
      try {
        return await pedidosRepository.cancelarDelCliente(
          request.params.id_pedido,
          request.params.id_cliente,
        );
      } catch (error: any) {
        return responderErrorPedido(error, reply);
      }
    },
  });

  fastify.get("/", {
    schema: {
      tags: ["clientes"],
      summary: "Obtener todos los clientes",
      response: {
        200: Type.Array(Cliente),
      },
    },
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
    handler: async function (request, reply) {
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
      body: ClienteInput,
      response: {
        201: Cliente,
      },
    },
    handler: async function (request, reply) {
      const cliente = await clientesRepository.create(request.body);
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
