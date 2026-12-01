import { type FastifyPluginAsync } from 'fastify'

const ingredientes: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/', async function (request, reply) {
    return 'estás en ingredientes'
  })
}

export default ingredientes