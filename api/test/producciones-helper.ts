import type { TestContext } from "./helper.ts";
import type {
  Produccion,
  ProduccionInput,
} from "../src/models/produccion-model.ts";
import { produccionesRepository } from "../src/repositories/producciones-repository.ts";

export const ID_INEXISTENTE = 999999999;

// Fecha aleatoria para no chocar con otras producciones de prueba.
export function fechaAleatoria(): string {
  const desde = Date.UTC(2000, 0, 1);
  const hasta = Date.UTC(2099, 11, 31);
  const ms = desde + Math.floor(Math.random() * (hasta - desde));
  return new Date(ms).toISOString().slice(0, 10);
}

export function sumarDias(fecha: string, dias: number): string {
  const resultado = new Date(`${fecha}T00:00:00.000Z`);
  resultado.setUTCDate(resultado.getUTCDate() + dias);
  return resultado.toISOString().slice(0, 10);
}

export function datosAleatorios(): ProduccionInput {
  return {
    fecha: fechaAleatoria(),
  };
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
    ...datosAleatorios(),
    ...datos,
  });
  borrarAlFinal(t, produccion.id_produccion);
  return produccion;
}
