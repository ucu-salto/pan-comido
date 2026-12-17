import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "node:process";

import { myPool } from "./db/database.ts";
import { produccionesRepository } from "./repositories/producciones-repository.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// El .env es solo para desarrollo local. En Railway (cron) las variables llegan
// por entorno y el archivo no existe: si falta, se avisa y se sigue.
const envPath = path.join(__dirname, "../../.env");
try {
  loadEnvFile(envPath);
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  console.warn(
    `[gen-prods] No se encontró ${envPath}; se usan las variables de entorno del sistema.`,
  );
}

const DIAS_POR_DEFECTO = 7;

/**
 * Cantidad de días a generar (incluyendo hoy).
 * Se configura con la variable de entorno DIAS_PRODUCCIONES.
 */
function leerDias(): number {
  const valor = process.env.DIAS_PRODUCCIONES?.trim();

  if (valor === undefined || valor === "") {
    return DIAS_POR_DEFECTO;
  }

  const dias = Number(valor);

  if (!Number.isInteger(dias) || dias < 1) {
    throw new Error(
      `DIAS_PRODUCCIONES debe ser un entero mayor o igual a 1 (recibido: "${valor}")`,
    );
  }

  return dias;
}

async function generarProducciones(): Promise<void> {
  const dias = leerDias();

  // Las fechas se calculan en PostgreSQL para no depender de la zona horaria de Node.
  // dia_semana: 0 = domingo, 1 = lunes, ..., 6 = sábado.
  const objetivo = await myPool.query<{ fecha: string; dia_semana: number }>(
    `SELECT to_char(CURRENT_DATE + dia, 'YYYY-MM-DD') AS fecha,
            EXTRACT(DOW FROM CURRENT_DATE + dia)::int AS dia_semana
       FROM generate_series(0, $1::int - 1) AS dia`,
    [dias],
  );

  // Fechas del rango que ya tienen al menos una producción.
  const existentes = await myPool.query<{ fecha: string }>(
    `SELECT DISTINCT to_char(fecha, 'YYYY-MM-DD') AS fecha
       FROM produccion
      WHERE fecha BETWEEN CURRENT_DATE AND CURRENT_DATE + $1::int - 1`,
    [dias],
  );
  const fechasExistentes = new Set(existentes.rows.map((fila) => fila.fecha));

  let creadas = 0;

  for (const { fecha, dia_semana } of objetivo.rows) {
    if (dia_semana === 0) {
      console.log(`- ${fecha}: domingo, no se genera producción`);
      continue;
    }

    if (fechasExistentes.has(fecha)) {
      console.log(`- ${fecha}: ya existe una producción, se omite`);
      continue;
    }

    const produccion = await produccionesRepository.create({ fecha });
    creadas += 1;
    console.log(
      `- ${fecha}: producción #${produccion.numero} creada (id ${produccion.id_produccion})`,
    );
  }

  console.log(
    `Listo: ${creadas} producción(es) creada(s) en ${dias} día(s) revisado(s).`,
  );
}

try {
  await generarProducciones();
} catch (error) {
  console.error("No se pudieron generar las producciones:", error);
  process.exitCode = 1;
} finally {
  await myPool.end();
}