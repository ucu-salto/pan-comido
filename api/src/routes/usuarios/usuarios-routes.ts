import { type FastifyPluginAsync } from 'fastify'

const usuarios: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/', async function (request, reply) {
    return 'this is an usuarios routes'
  })
}

export default usuarios
