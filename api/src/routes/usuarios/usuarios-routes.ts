import { type FastifyPluginAsync } from "fastify";
import { Type } from "typebox";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";
import {
  Usuario,
  UsuarioInput,
  UsuarioParams,
} from "../../models/usuarios-models.ts"; //BORRAR TODOS LOS
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
//aca tengo que agregar FastifyPluginAsyncTypebox...
const usuarios: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  // Listar todos los usuarios
  fastify.get("/", {
    schema: { tags: ["usuarios"], response: { 200: Type.Array(Usuario) } },
    handler: async function (request, reply) {
      return await usuariosRepository.getAll();
    },
  });

  // Obtener un usuario por id
  fastify.get("/:id_usuario", {
    schema: {
      tags: ["usuarios"],
      params: UsuarioParams,
      response: { 200: Usuario },
    },
    handler: async function (request: any, reply) {
      const id = request.params.id_usuario; //no lo hacemos mas
      const usuario = await usuariosRepository.getById(id);
      if (!usuario) {
        return reply.notFound("Usuario no encontrado");
      }
      return usuario;
    },
  });

  // Crear un usuario
  fastify.post("/", {
    schema: {
      tags: ["usuarios"],
      body: UsuarioInput,
      response: { 201: Usuario },
    },
    handler: async function (request: any, reply) {
      try {
        const nuevo = await usuariosRepository.create(request.body);
        return reply.code(201).send(nuevo);
      } catch (error: any) {
        if (error.code === "23505") {
          return reply.conflict("El username o el email ya existe");
        }
        throw error;
      }
    },
  });

  // Modificar un usuario
  fastify.put("/:id_usuario", {
    schema: {
      tags: ["usuarios"],
      params: UsuarioParams,
      body: Type.Partial(UsuarioInput),
      response: { 200: Usuario },
    },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_usuario);
      try {
        const modificado = await usuariosRepository.update(id, request.body);
        if (!modificado) {
          return reply.notFound("Usuario no encontrado");
        }
        return modificado;
      } catch (error: any) {
        if (error.code === "23505") {
          return reply.conflict("El username o el email ya existe");
        }
        throw error;
      }
    },
  });

  // Desactivar un usuario (borrado lógico)
  fastify.delete("/:id_usuario", {
    schema: { tags: ["usuarios"], params: UsuarioParams },
    handler: async function (request: any, reply) {
      const id = Number(request.params.id_usuario);
      const borrado = await usuariosRepository.delete(id);
      if (!borrado) {
        return reply.notFound("Usuario no encontrado");
      }
      return reply.code(204).send();
    },
  });
};

export default usuarios;
