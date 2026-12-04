// Qué hace:
// - `responderError`: traduce los errores a respuestas claras para el front. Un error con `status` sale tal cual (400 o 409). `23503` es una clave foránea inexistente (cliente, producción o producto) y `23505` es un producto repetido.
// - `GET /` y `GET /:id_pedido`: listan y consultan.
// - `POST /`: crea y responde 201 con el pedido completo.
// - `PUT /:id_pedido`: reemplaza el pedido completo. El front debe mandar siempre el body entero (cliente, fecha y todos los productos).
// - `DELETE /:id_pedido`: responde 204 sin contenido.
// - Todas llevan `tags: ["pedidos"]` para agruparse en Swagger.

import { type FastifyPluginAsync } from "fastify";
import { Type } from "typebox";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";
import {
  Pedido,
  PedidoInput,
  PedidoParams,
} from "../../models/pedido-model.ts";

function responderError(error: any, reply: any) {
  if (error.status) {
    return reply.code(error.status).send({ message: error.message });
  }
  if (error.code === "23503") {
    return reply.badRequest(
      "El cliente, la produccion o un producto no existe",
    );
  }
  if (error.code === "23505") {
    return reply.badRequest("Hay un producto repetido en el pedido");
  }
  throw error;
}

const pedidos: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get("/", {
    schema: { tags: ["pedidos"], response: { 200: Type.Array(Pedido) } },
    handler: async function () {
      return await pedidosRepository.getAll();
    },
  });

  fastify.get("/:id_pedido", {
    schema: {
      tags: ["pedidos"],
      params: PedidoParams,
      response: { 200: Pedido },
    },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      const pedido = await pedidosRepository.getById(id);
      if (!pedido) {
        return reply.notFound("Pedido no encontrado");
      }
      return pedido;
    },
  });

  fastify.post("/", {
    schema: {
      tags: ["pedidos"],
      body: PedidoInput,
      response: { 201: Pedido },
    },
    handler: async function (request: any, reply) {
      try {
        const nuevo = await pedidosRepository.create(request.body);
        return reply.code(201).send(nuevo);
      } catch (error: any) {
        return responderError(error, reply);
      }
    },
  });

  fastify.put("/:id_pedido", {
    schema: {
      tags: ["pedidos"],
      params: PedidoParams,
      body: PedidoInput,
      response: { 200: Pedido },
    },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      try {
        const modificado = await pedidosRepository.update(id, request.body);
        if (!modificado) {
          return reply.notFound("Pedido no encontrado");
        }
        return modificado;
      } catch (error: any) {
        return responderError(error, reply);
      }
    },
  });

  fastify.delete("/:id_pedido", {
    schema: { tags: ["pedidos"], params: PedidoParams },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      try {
        const borrado = await pedidosRepository.delete(id);
        if (!borrado) {
          return reply.notFound("Pedido no encontrado");
        }
        return reply.code(204).send();
      } catch (error: any) {
        return responderError(error, reply);
      }
    },
  });
};

export default pedidos; // import { type FastifyPluginAsync } from "fastify";
// import type { PedidoInput } from "../../models/pedido-model.ts";
// import { pedidosRepository } from "../../repositories/pedidos-repository.ts";

// //interface ParamsPedido {
// //  id_pedido: string;
// //}

// const pedidos: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
//   fastify.get("/", async function (request, reply) {
//     return await pedidosRepository.getAll();
//   });

//   /*fastify.get<{ Params: ParamsPedido }>(
//     "/:id_pedido",
//     async function (request, reply) {
//       const pedido = await pedidosRepository.getById(
//         Number(request.params.id_pedido),
//       );
//       if (!pedido) return reply.notFound("Pedido no encontrado");
//       return pedido;
//     },
//   );*/

//   fastify.post<{ Body: PedidoInput }>("/", async function (request, reply) {
//     const pedido = await pedidosRepository.create(request.body);
//     return reply.code(201).send(pedido);
//   });

//   /*fastify.put<{ Params: ParamsPedido; Body: PedidoInput }>(
//     "/:id_pedido",
//     async function (request, reply) {
//       const pedido = await pedidosRepository.update(
//         Number(request.params.id_pedido),
//         request.body,
//       );
//       if (!pedido) return reply.notFound("Pedido no encontrado");
//       return pedido;
//     },
//   );

//   fastify.delete<{ Params: ParamsPedido }>(
//     "/:id_pedido",
//     async function (request, reply) {
//       const pedido = await pedidosRepository.delete(
//         Number(request.params.id_pedido),
//       );
//       if (!pedido) return reply.notFound("Pedido no encontrado");
//       return reply.code(204).send();
//     },
//   );*/
// };

// export default pedidos;
