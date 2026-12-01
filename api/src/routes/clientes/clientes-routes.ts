import { type FastifyPluginAsync } from 'fastify'

const clientesRoutes: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/', async function (request, reply) {
    return { mensaje: 'Estas en la ruta de clientes' }
  })
}

export default clientesRoutes