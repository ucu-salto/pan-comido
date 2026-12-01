import { type FastifyPluginAsync } from 'fastify'

const produccionesRoute : FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/', async function (request, reply) {
    return { mensaje: 'Estas en la ruta de producciones' }
  })
}

export default produccionesRoute