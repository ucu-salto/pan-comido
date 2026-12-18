import { Type } from "typebox";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";
import {
  Usuario,
  UsuarioCrearInput,
  UsuarioInput,
  UsuarioParams,
} from "../../models/usuarios-models.ts";
import { PasswordInput } from "../../models/auth-model.ts";
import { authRepository } from "../../repositories/auth-repository.ts";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";

const usuarios: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  // Toda la gestion de usuarios es solo del ADMIN (sin token 401, otro rol 403).
  // Va como hook del plugin para que ninguna ruta de este archivo quede sin proteger.
  fastify.addHook("preHandler", fastify.tieneRol(["ADMIN"]));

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
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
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
      body: UsuarioCrearInput,
      response: { 201: Usuario },
    },
    handler: async function (request, reply) {
      // La contrasena no es parte del usuario: se guarda aparte, en credenciales
      const { password, ...datos } = request.body;
      const nuevo = await usuariosRepository.create(datos, password);
      return reply.code(201).send(nuevo);
      // try {
      //   const nuevo = await usuariosRepository.create(request.body);
      //   return reply.code(201).send(nuevo);
      // } catch (error) {
      //   return reply.conflict("El username o el email ya existe");
      // }
    },
  });

  // Modificar un usuario
  fastify.put("/:id_usuario", {
    schema: {
      tags: ["usuarios"],
      params: UsuarioParams,
      body: UsuarioInput,
      response: { 200: Usuario },
    },
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
      const modificado = await usuariosRepository.update(id, request.body);
      if (!modificado) {
        return reply.notFound("Usuario no encontrado");
      }
      return modificado;
      // try {
      //   const modificado = await usuariosRepository.update(id, request.body);
      //   if (!modificado) {
      //     return reply.notFound("Usuario no encontrado");
      //   }
      //   return modificado;
      // } catch (error) {
      //   return reply.conflict("El username o el email ya existe");
      // }
    },
  });

  // Activar o desactivar un usuario
  fastify.patch("/:id_usuario", {
    schema: {
      tags: ["usuarios"],
      params: UsuarioParams,
      body: Type.Object({ activo: Type.Boolean() }),
    },
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
      const updated = request.body.activo
        ? await usuariosRepository.activate(id)
        : await usuariosRepository.deactivate(id);
      if (!updated) {
        return reply.notFound("Usuario no encontrado");
      }
      return reply.code(200).send();
    },
  });

  // Restablecer la contraseña de un usuario (la escribe el admin)
  fastify.put("/:id_usuario/password", {
    schema: {
      tags: ["usuarios"],
      params: UsuarioParams,
      body: PasswordInput,
    },
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
      const usuario = await usuariosRepository.getById(id);
      if (!usuario) {
        return reply.notFound("Usuario no encontrado");
      }
      await authRepository.restablecerPassword(id, request.body.password);
      return reply.code(204).send();
    },
  });

  // Eliminar un usuario
  fastify.delete("/:id_usuario", {
    schema: { tags: ["usuarios"], params: UsuarioParams },
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
      const borrado = await usuariosRepository.delete(id);
      if (!borrado) {
        return reply.notFound("Usuario no encontrado");
      }
      return reply.code(204).send();
    },
  });

  // Revocar todas las sesiones de un usuario (borra sus refresh tokens)
  fastify.delete("/:id_usuario/sesiones", {
    schema: { tags: ["usuarios"], params: UsuarioParams },
    handler: async function (request, reply) {
      const id = request.params.id_usuario;
      const usuario = await usuariosRepository.getById(id);
      if (!usuario) {
        return reply.notFound("Usuario no encontrado");
      }
      await usuariosRepository.revocarSesiones(id);
      return reply.code(204).send();
    },
  });
};

export default usuarios;
