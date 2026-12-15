import fastifyPlugin from "fastify-plugin";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

export default fastifyPlugin(async function (fastify, opt) {
  const frontUrl = process.env.FRONT_URL;
  if (!frontUrl) {
    throw new Error("FRONT_URL environment variable is not defined");
  }
  await fastify.register(swagger, {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Test swagger",
        description: "Testing the Fastify swagger API",
        version: "0.1.0",
      },
      servers: [
        {
          url: "http://localhost:3000",
          description: "Development server",
        },
        {
          url: frontUrl + "/api",
          description: "Development server",
        },
      ],
      tags: [
        { name: "auth", description: "Rutas de autenticación" },
        { name: "usuarios", description: "Rutas de usuarios" },
        { name: "productos", description: "Rutas de productos" },
        { name: "ingredientes", description: "Rutas de ingredientes" },
        { name: "producciones", description: "Rutas de Produccions" },
        { name: "clientes", description: "Rutas de Clientes" },
        { name: "whatsapp", description: "Webhook de la WhatsApp Cloud API (lo llama Meta)" },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
      externalDocs: {
        url: "https://swagger.io",
        description: "Find more info here",
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "none",
      deepLinking: false,
    },
    uiHooks: {
      onRequest: function (request, reply, next) {
        next();
      },
      preHandler: function (request, reply, next) {
        next();
      },
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
    transformSpecification: (swaggerObject, request, reply) => {
      return swaggerObject;
    },
    transformSpecificationClone: true,
  });
});
