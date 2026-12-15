import { randomUUID } from "node:crypto";
import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { FastifyReply } from "fastify";
import {
  CambiarPasswordInput,
  LoginInput,
  TokenResponse,
} from "../../models/auth-model.ts";
import type { Usuario } from "../../models/usuarios-models.ts";
import { authRepository } from "../../repositories/auth-repository.ts";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";
import { TelefonoLoginInput } from "../../models/auth-model.ts";

const DURACION_ACCESS = "2h";
const DURACION_REFRESH = "7d";

// El navegador solo manda la cookie a las rutas que empiezan con esto.
// Es /api/auth porque el front llama a la API a través del proxy /api.
// Así la cookie llega a /refresh y a /logout.
const refreshPath = "/api/auth";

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

  // Guarda el refresh token en la base y lo manda en la cookie
  async function guardarRefreshToken(
    reply: FastifyReply,
    refreshToken: string,
  ): Promise<void> {
    // Decodificamos el refresh para tener { id_usuario, jti, exp, ... }
    const decodificado = fastify.jwt.decode<{
      id_usuario: number;
      jti: string;
      exp: number;
    }>(refreshToken);
    if (!decodificado) {
      throw fastify.httpErrors.internalServerError(
        "No se pudo crear el refresh token",
      );
    }
    await authRepository.addRefreshToken(decodificado, refreshToken);

    reply.setCookie("refreshToken", refreshToken, {
      path: refreshPath,
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
    });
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
      await guardarRefreshToken(reply, crearRefreshToken(usuario));
      return { token: crearAccessToken(usuario) };
    },
  });

  // Login del cliente: mismo resultado que /login/username
  fastify.post("/login/telefono", {
    schema: {
      tags: ["auth"],
      summary: "Iniciar sesión con teléfono (cliente)",
      body: TelefonoLoginInput,
      response: {
        200: TokenResponse,
      },
    },
    handler: async function (request, reply) {
      const { telefono, password } = request.body;
      const usuario = await authRepository.telefonoLogin(telefono, password);
      if (!usuario) {
        return reply.unauthorized("Teléfono o contraseña incorrectos");
      }
      await guardarRefreshToken(reply, crearRefreshToken(usuario));
      return { token: crearAccessToken(usuario) };
    },
  });

  fastify.post("/refresh", {
    schema: {
      tags: ["auth"],
      summary: "Obtener un access token nuevo (usa la cookie refreshToken)",
      response: {
        200: TokenResponse,
      },
    },
    handler: async function (request, reply) {
      // Verifica el refresh token que viene en la cookie (no el del header).
      // Si no es válido o venció, tira un 401 y carga request.user.
      await request.jwtVerify({ onlyCookie: true });

      const refreshToken = request.cookies.refreshToken as string;
      const valido = await authRepository.verifyRefreshToken(
        request.user,
        refreshToken,
      );
      if (!valido) {
        return reply.unauthorized("Refresh token inválido o vencido");
      }
      await authRepository.removeRefreshToken(request.user);

      const usuario = await usuariosRepository.getById(request.user.id_usuario);
      if (!usuario || !usuario.activo) {
        return reply.unauthorized("Usuario no encontrado o desactivado");
      }
      await guardarRefreshToken(reply, crearRefreshToken(usuario));
      return { token: crearAccessToken(usuario) };
    },
  });

  fastify.post("/logout", {
    schema: {
      tags: ["auth"],
      summary: "Cerrar sesión (borra el refresh token y la cookie)",
    },
    handler: async function (request, reply) {
      const refreshToken = request.cookies.refreshToken;
      if (refreshToken) {
        const decodificado = fastify.jwt.decode<{ jti?: string }>(refreshToken);
        if (decodificado) {
          await authRepository.removeRefreshToken(decodificado);
        }
      }
      reply.clearCookie("refreshToken", { path: refreshPath });
      return reply.code(204).send();
    },
  });

  // El usuario sale del token, no de la URL.
  fastify.put("/password", {
    schema: {
      tags: ["auth"],
      summary: "Cambiar mi propia contraseña",
      security: [{ bearerAuth: [] }],
      body: CambiarPasswordInput,
    },
    preHandler: fastify.authenticate,
    handler: async function (request, reply) {
      const { password_actual, password_nueva, password_repetida } =
        request.body;
      if (password_nueva !== password_repetida) {
        return reply.badRequest("Las contraseñas nuevas no coinciden");
      }
      const cambiada = await authRepository.cambiarPassword(
        request.user.id_usuario,
        password_actual,
        password_nueva,
      );
      if (!cambiada) {
        return reply.badRequest("La contraseña actual es incorrecta");
      }
      return reply.code(204).send();
    },
  });
};

export default auth;
