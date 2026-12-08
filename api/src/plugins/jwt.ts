import fp from "fastify-plugin";
import jwt from "@fastify/jwt";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { Usuario } from "../models/usuarios-models.ts";

type Rol = Usuario["rol"];

export default fp(async (fastify) => {
  const secret = process.env.FASTIFY_SECRET;
  if (!secret) {
    throw new Error("FASTIFY_SECRET environment variable is not defined");
  }

  // Con la opción cookie, jwtVerify también puede leer el token
  // de la cookie refreshToken (la usamos en /auth/refresh).
  await fastify.register(jwt, {
    secret,
    cookie: { cookieName: "refreshToken", signed: false },
  });

  // Verifica que el request traiga un access token válido.
  // Si no es válido, jwtVerify tira un error 401.
  fastify.decorate(
    "authenticate",
    async function (request: FastifyRequest, reply: FastifyReply) {
      await request.jwtVerify();
    },
  );

  // Devuelve una función que verifica que el usuario tenga alguno de los roles.
  // Se usa después de authenticate, por ejemplo:
  // onRequest: [fastify.authenticate, fastify.verificarRol(["ADMIN"])]
  fastify.decorate("verificarRol", function (roles: Rol[]) {
    return async function (request: FastifyRequest, reply: FastifyReply) {
      if (!roles.includes(request.user.rol)) {
        return reply.forbidden("No tenés permiso para esta acción");
      }
    };
  });
});

declare module "fastify" {
  interface FastifyInstance {
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    verificarRol(
      roles: Rol[],
    ): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

// Lo que va adentro de los tokens.
// El refresh token además lleva jti (un id único para guardarlo en la base).
declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { id_usuario: number; username: string; rol: Rol; jti?: string };
    user: { id_usuario: number; username: string; rol: Rol; jti?: string };
  }
}
