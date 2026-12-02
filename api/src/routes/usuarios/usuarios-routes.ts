import { type FastifyPluginAsync } from "fastify";
import { usuariosRepository } from "../../repositories/usuarios-repo.ts";
import { Type } from "typebox";
import { Usuario } from "../../models/usuarios-models.ts";

const usuarios: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get("/", {
    schema: { tags: ["Usuarios"], response: { 200: Type.Array(Usuario) } },
    handler: async function (request, reply) {
      return await usuariosRepository.getAll();
    },
  });
};

export default usuarios;
