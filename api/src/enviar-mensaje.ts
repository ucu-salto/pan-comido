// Envía un mensaje de texto por WhatsApp desde la terminal.
//
// Uso (desde la carpeta api):
//   npm run enviar-mensaje -- 59899123456 "Hola!"
//
// El número va con código de país, sin "+" ni espacios.
// Lee WHATSAPP_PHONE_NUMBER_ID y WHATSAPP_ACCESS_TOKEN del .env de la raíz.

import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "node:process";

import { enviarTexto, leerConfigWhatsapp } from "./services/whatsapp-service.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnvFile(path.join(__dirname, "../../.env"));

async function main(): Promise<number> {
  const [to, body = "¡Hola desde Pan Comido!"] = process.argv.slice(2);

  if (!to || !/^\d{8,15}$/.test(to)) {
    console.error('Uso: npm run enviar-mensaje -- <numero_destino> "<mensaje>"');
    console.error("El número va con código de país, sin + ni espacios (ej: 59899123456).");
    return 1;
  }

  const config = leerConfigWhatsapp();
  if (!config) {
    console.error("Faltan WHATSAPP_PHONE_NUMBER_ID y/o WHATSAPP_ACCESS_TOKEN en el .env");
    return 1;
  }

  const { ok, data } = await enviarTexto(config, to, body);
  console.log(ok ? "Enviado:" : "Error:", JSON.stringify(data, null, 2));
  return ok ? 0 : 1;
}

main()
  .then((codigo) => process.exit(codigo))
  .catch((err) => {
    console.error("Error enviando el mensaje:", err);
    process.exit(1);
  });
