import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import {
  LoginInput,
  LoginResponse,
  RefreshInput,
  TokensResponse,
} from "../../models/auth-model.ts";
import type { Usuario } from "../../models/usuarios-models.ts";
import { authRepository } from "../../repositories/auth-repository.ts";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";

const DURACION_ACCESS = "15m";

const auth: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  function crearAccessToken(usuario: Usuario): string {
    return fastify.jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        username: usuario.username,
        rol: usuario.rol,
      },
      { expiresIn: DURACION_ACCESS },
    );
  }

  fastify.post("/login", {
    schema: {
      tags: ["auth"],
      summary: "Iniciar sesión",
      body: LoginInput,
      response: {
        200: LoginResponse,
      },
    },
    handler: async function (request, reply) {
      const { username, password } = request.body;
      const usuario = await authRepository.verificarCredenciales(
        username,
        password,
      );
      if (!usuario) {
        return reply.unauthorized("Usuario o contraseña incorrectos");
      }
      const access_token = crearAccessToken(usuario);
      const refresh_token = await authRepository.crearRefreshToken(
        usuario.id_usuario,
      );
      return { access_token, refresh_token, usuario };
    },
  });

  fastify.post("/refresh", {
    schema: {
      tags: ["auth"],
      summary: "Obtener un access token nuevo con el refresh token",
      body: RefreshInput,
      response: {
        200: TokensResponse,
      },
    },
    handler: async function (request, reply) {
      const { refresh_token } = request.body;
      const id_usuario = await authRepository.buscarRefreshToken(refresh_token);
      if (!id_usuario) {
        return reply.unauthorized("Refresh token inválido o vencido");
      }
      const usuario = await usuariosRepository.getById(id_usuario);
      if (!usuario || !usuario.activo) {
        return reply.unauthorized("Usuario no encontrado o desactivado");
      }
      await authRepository.borrarRefreshToken(refresh_token);
      const nuevo_refresh = await authRepository.crearRefreshToken(id_usuario);
      return {
        access_token: crearAccessToken(usuario),
        refresh_token: nuevo_refresh,
      };
    },
  });

  fastify.post("/logout", {
    schema: {
      tags: ["auth"],
      summary: "Cerrar sesión (borra el refresh token)",
      body: RefreshInput,
    },
    handler: async function (request, reply) {
      await authRepository.borrarRefreshToken(request.body.refresh_token);
      return reply.code(204).send();
    },
  });
};

export default auth;
