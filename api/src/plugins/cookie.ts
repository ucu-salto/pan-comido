import fp from "fastify-plugin";
import cookie from "@fastify/cookie";

// Permite leer cookies (request.cookies) y setearlas (reply.setCookie).
// Lo usamos para mandar el refresh token en una cookie httpOnly.
export default fp(async (fastify) => {
  await fastify.register(cookie);
});
