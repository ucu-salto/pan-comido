import * as path from "node:path";
import AutoLoad, { type AutoloadPluginOptions } from "@fastify/autoload";
import sensible from "@fastify/sensible";
import { type FastifyPluginAsync } from "fastify";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "node:process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// El .env es solo para desarrollo local. En Docker, CI y Railway las variables
// llegan por entorno y el archivo no existe: si falta, se avisa y se sigue.
const envPath = path.join(__dirname, "../../.env");
try {
  loadEnvFile(envPath);
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  console.warn(
    `[app] No se encontró ${envPath}; se usan las variables de entorno del sistema.`,
  );
}

export type AppOptions = {
  // Place your custom options for app below here.
} & Partial<AutoloadPluginOptions>;

// Pass --options via CLI arguments in command to enable these options.
const options: AppOptions = {};

const app: FastifyPluginAsync<AppOptions> = async (
  fastify,
  opts,
): Promise<void> => {
  // Place here your custom code!

  // Manejo global de violaciones de integridad de PostgreSQL:

  fastify.setErrorHandler(function (error, request, reply) {
    const code = (error as { code?: string }).code;

    switch (code) {
      // Violación de integridad genérica
      case "23000":
        return reply.badRequest("Violación de integridad genérica");
      // Operación restringida por una relación existente
      case "23001":
        return reply.conflict(
          "Operación restringida por una relación existente",
        );
      // NOT NULL violation
      case "23502":
        return reply.badRequest("Falta un dato obligatorio");
      // Foreign key violation
      case "23503":
        return reply.notFound("Elemento no encontrado");
      // Unique violation
      case "23505":
        return reply.conflict("El elemento ya existe");
      // Check violation
      case "23514":
        return reply.badRequest("Valor inválido");
      // Exclusion violation
      case "23P01":
        return reply.conflict(
          "El elemento entra en conflicto con otro existente",
        );
      // RAISE EXCEPTION de un trigger (ej: pedido sin produccion abierta para su fecha)
      case "P0001":
        return reply.badRequest((error as Error).message);
    }

    return reply.send(error);
  });

  await fastify.register(sensible);

  // Do not touch the following lines

  // This loads all plugins defined in plugins
  // those should be support plugins that are reused
  // through your application
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: opts,
    forceESM: true,
  });

  // This loads all plugins defined in routes
  // define your routes in one of these
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: opts,
    forceESM: true,
  });

};
//esto es de la doc de fastify

export default app;
export { app, options };
