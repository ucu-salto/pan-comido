import type { TestContext } from "./helper.ts";
import type {
  Produccion,
  ProduccionInput,
} from "../src/models/produccion-model.ts";
import { produccionesRepository } from "../src/repositories/producciones-repository.ts";
import { myPool } from "../src/db/database.ts";

export const ID_INEXISTENTE = 999999999;

let fechaBase: string | null = null;
let offset = 0;

// Usa la fecha máxima de produccion y le suma 1, 2, 3... para no repetir días.
export async function fechaAleatoria(): Promise<string> {
  if (fechaBase === null) {
    const res = await myPool.query<{ max: string | null }>(
      "SELECT MAX(fecha)::text AS max FROM produccion",
    );
    fechaBase = res.rows[0].max ?? "2090-01-01";
  }
  offset += 1;
  return sumarDias(fechaBase, offset);
}

export function sumarDias(fecha: string, dias: number): string {
  const resultado = new Date(`${fecha}T00:00:00.000Z`);
  resultado.setUTCDate(resultado.getUTCDate() + dias);
  return resultado.toISOString().slice(0, 10);
}

export async function datosAleatorios(): Promise<ProduccionInput> {
  return { fecha: await fechaAleatoria() };
}

export function borrarAlFinal(t: TestContext, id_produccion: number) {
  t.after(async () => {
    await produccionesRepository.delete(id_produccion);
  });
}

export async function crearProduccionDePrueba(
  t: TestContext,
  datos: Partial<ProduccionInput> = {},
): Promise<Produccion> {
  const produccion = await produccionesRepository.create({
    ...(await datosAleatorios()),
    ...datos,
  });
  borrarAlFinal(t, produccion.id_produccion);
  return produccion;
}
