import { randomUUID } from "node:crypto";
import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import {
  LoginInput,
  RefreshInput,
  TokenResponse,
  TokensResponse,
} from "../../models/auth-model.ts";
import type { Usuario } from "../../models/usuarios-models.ts";
import { authRepository } from "../../repositories/auth-repository.ts";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";

const DURACION_ACCESS = "2h";
const DURACION_REFRESH = "7d";

// La cookie del refresh token solo se manda a esta ruta
const refreshPath = "/auth/refresh";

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

  // El refresh token es un JWT con un jti (id único) para guardarlo en la base
  function crearRefreshToken(usuario: Usuario): string {
    return fastify.jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        username: usuario.username,
        rol: usuario.rol,
        jti: randomUUID(),
      },
      { expiresIn: DURACION_REFRESH },
    );
  }

  fastify.post("/login/username", {
    schema: {
      tags: ["auth"],
      summary: "Iniciar sesión con username",
      body: LoginInput,
      response: {
        200: TokenResponse,
      },
    },
    handler: async function (request, reply) {
      const { username, password } = request.body;
      const usuario = await authRepository.usernameLogin(username, password);
      if (!usuario) {
        return reply.unauthorized("Usuario o contraseña incorrectos");
      }
      const accessToken = crearAccessToken(usuario);
      const refreshToken = crearRefreshToken(usuario);

      // Decodificamos el refresh para tener { id_usuario, jti, exp, ... }
      const decodificado = fastify.jwt.decode<{
        id_usuario: number;
        jti: string;
        exp: number;
      }>(refreshToken);
      if (!decodificado) {
        return reply.internalServerError("No se pudo crear el refresh token");
      }
      await authRepository.addRefreshToken(decodificado, refreshToken);

      reply.setCookie("refreshToken", refreshToken, {
        path: refreshPath,
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7, // 7 días, en segundos
      });
      return { token: accessToken };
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
