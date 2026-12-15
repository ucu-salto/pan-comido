// Qué hace:
// - `responderError`: traduce los errores a respuestas claras para el front. Un error con `status` sale tal cual (400 o 409). `23503` es una clave foránea inexistente (cliente, producción o producto) y `23505` es un producto repetido.
// - `GET /` y `GET /:id_pedido`: listan y consultan.
// - `POST /`: crea y responde 201 con el pedido completo.
// - `PUT /:id_pedido`: reemplaza el pedido completo. El front debe mandar siempre el body entero (cliente, fecha y todos los productos).
// - `DELETE /:id_pedido`: solo ADMIN. Produccion abierta: borra y responde 204. Produccion iniciada: cancela el pedido, lo pasa al cliente Mostrador y responde 200 con el pedido.
// - Todas llevan `tags: ["pedidos"]` para agruparse en Swagger.

import { type FastifyPluginAsync } from "fastify";
import { Type } from "typebox";
import { pedidosRepository } from "../../repositories/pedidos-repository.ts";
import {
  Pedido,
  PedidoInput,
  PedidoParams,
  PedidoFiltros,
  PedidoEstadoInput,
  PedidoProductoParams,
  PedidoProductoEnvasadoInput,
} from "../../models/pedido-model.ts";

// A que estados puede pasar a mano un pedido (ver documentacion/estados.md).
// INGRESADO -> ELABORACION lo hace el trigger al iniciar la produccion,
// y ELABORACION -> LISTO lo hace el trigger cuando todos los productos estan envasados.
const TRANSICIONES: Record<string, string[]> = {
  INGRESADO: ["CANCELADO"],
  ELABORACION: ["CANCELADO"],
  LISTO: ["ELABORACION", "ENTREGADO", "CANCELADO"],
  ENTREGADO: ["LISTO"],
  CANCELADO: ["ELABORACION"],
};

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
    // schema: { tags: ["pedidos"], response: { 200: Type.Array(Pedido) } },
    schema: {
      tags: ["pedidos"],
      querystring: PedidoFiltros,
      response: { 200: Type.Array(Pedido) },
    },
    // handler: async function () {
    //   return await pedidosRepository.getAll();
    // },
    handler: async function (request: any) {
      return await pedidosRepository.getAll(request.query);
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

  // Solo ADMIN. Produccion abierta: borra el pedido (204).
  // Produccion iniciada: lo cancela y lo pasa a Mostrador (200 con el pedido).
  fastify.delete("/:id_pedido", {
    schema: {
      tags: ["pedidos"],
      params: PedidoParams,
      response: { 200: Pedido, 204: Type.Null() },
    },
    preHandler: fastify.tieneRol(["ADMIN"]),
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      try {
        const resultado = await pedidosRepository.eliminar(id);
        if (!resultado) {
          return reply.notFound("Pedido no encontrado");
        }
        if (resultado.accion === "CANCELADO") {
          return reply.code(200).send(resultado.pedido);
        }
        return reply.code(204).send();
      } catch (error: any) {
        return responderError(error, reply);
      }
    },
  });

  // Cancelar, entregar, o volver un pedido a un estado anterior
  fastify.patch("/:id_pedido/estado", {
    schema: {
      tags: ["pedidos"],
      params: PedidoParams,
      body: PedidoEstadoInput,
      response: { 200: Pedido },
    },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      const nuevoEstado = request.body.estado;
      // Cancelar es solo del administrador
      if (nuevoEstado === "CANCELADO") {
        await fastify.tieneRol(["ADMIN"])(request, reply);
        if (reply.sent) {
          return reply;
        }
      }
      const pedido = await pedidosRepository.getById(id);
      if (!pedido) {
        return reply.notFound("Pedido no encontrado");
      }
      if (!TRANSICIONES[pedido.estado].includes(nuevoEstado)) {
        return reply.conflict(
          "No se puede pasar de " + pedido.estado + " a " + nuevoEstado,
        );
      }
      return await pedidosRepository.cambiarEstado(id, nuevoEstado);
    },
  });

  // Marcar o desmarcar un producto del pedido como envasado
  fastify.patch("/:id_pedido/productos/:id_producto", {
    schema: {
      tags: ["pedidos"],
      params: PedidoProductoParams,
      body: PedidoProductoEnvasadoInput,
      response: { 200: Pedido },
    },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_pedido);
      const id_producto = Number(request.params.id_producto);
      const pedido = await pedidosRepository.getById(id);
      if (!pedido) {
        return reply.notFound("Pedido no encontrado");
      }
      const existe = await pedidosRepository.marcarProducto(
        pedido.id_produccion,
        id,
        id_producto,
        request.body.envasado,
      );
      if (!existe) {
        return reply.notFound("El pedido no tiene ese producto");
      }
      return await pedidosRepository.getById(id);
    },
  });
};

export default pedidos;

// import { type FastifyPluginAsync } from "fastify";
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
