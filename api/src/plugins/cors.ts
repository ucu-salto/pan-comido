import type { FastifyCorsOptions } from "@fastify/cors";
import fp from "fastify-plugin";

import cors from "@fastify/cors";

export default fp<FastifyCorsOptions>(async (fastify) => {
  const frontUrl = process.env.FRONT_URL;
  if (!frontUrl) {
    throw new Error("FRONT_URL environment variable is not defined");
  }
  fastify.register(cors, {
    origin: [frontUrl, "http://localhost:3000"],
    methods: "*",
  });
});
