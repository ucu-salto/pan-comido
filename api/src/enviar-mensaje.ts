// Envía un mensaje de prueba por WhatsApp desde la terminal.
// Hace lo mismo que el curl de la consola de Meta (WhatsApp > API Setup),
// pero armando la petición con fetch (ver services/whatsapp-service.ts).
//
// Uso (desde la carpeta api):
//   npm run enviar-mensaje
//       Manda la plantilla hello_world a WHATSAPP_NUMERO_PRUEBA (igual que el curl).
//   npm run enviar-mensaje -- 59899123456
//       Manda la plantilla hello_world a ese número.
//   npm run enviar-mensaje -- 59899123456 "Hola!"
//       Manda un texto. Meta solo lo entrega si ese número te escribió en las
//       últimas 24 horas; si no, mandá primero la plantilla.
//
// El número va con código de país, sin "+" ni espacios.
// Lee WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, WHATSAPP_API_VERSION y
// WHATSAPP_NUMERO_PRUEBA del .env de la raíz.

import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "node:process";

import {
  enviarPlantilla,
  enviarTexto,
  leerConfigWhatsapp,
} from "./services/whatsapp-service.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnvFile(path.join(__dirname, "../../.env"));

async function main(): Promise<number> {
  const [argNumero, texto] = process.argv.slice(2);
  const to = argNumero ?? process.env.WHATSAPP_NUMERO_PRUEBA;

  if (!to || !/^\d{8,15}$/.test(to)) {
    console.error('Uso: npm run enviar-mensaje [-- <numero_destino> ["<texto>"]]');
    console.error("Sin número, usa WHATSAPP_NUMERO_PRUEBA del .env.");
    console.error("El número va con código de país, sin + ni espacios (ej: 59899123456).");
    return 1;
  }

  const config = leerConfigWhatsapp();
  if (!config) {
    console.error("Faltan WHATSAPP_PHONE_NUMBER_ID y/o WHATSAPP_ACCESS_TOKEN en el .env");
    return 1;
  }

  const resultado = texto
    ? await enviarTexto(config, to, texto)
    : await enviarPlantilla(config, to);

  console.log(
    resultado.ok ? `Enviado (${texto ? "texto" : "plantilla hello_world"}) a ${to}:` : `Error ${resultado.status}:`,
    JSON.stringify(resultado.data, null, 2),
  );
  if (resultado.status === 401) {
    console.error("El access token es inválido o venció. Generá uno nuevo en la consola de Meta.");
  }
  return resultado.ok ? 0 : 1;
}

main()
  .then((codigo) => {
    process.exitCode = codigo;
  })
  .catch((err) => {
    console.error("Error enviando el mensaje:", err);
    process.exitCode = 1;
  });
