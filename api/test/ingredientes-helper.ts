import { randomBytes } from "node:crypto";
import type { TestContext } from "./helper.ts";
import type {
  Ingrediente,
  IngredienteInput,
} from "../src/models/ingredientes-models.ts";
import { ingredientesRepository } from "../src/repositories/ingredientes-repository.ts";

export const ID_INEXISTENTE = 999999999;
// mayor que el maximo de int4 (2147483647)
export const ID_FUERA_DE_RANGO = 3000000000;

export function datosAleatorios(): IngredienteInput {
  const aleatorio: string = randomBytes(10).toString("hex");
  return {
    nombre: "Ingrediente " + aleatorio,
  };
}

export function borrarAlFinal(t: TestContext, id_ingrediente: number) {
  t.after(async () => {
    await ingredientesRepository.delete(id_ingrediente);
  });
}

export async function crearIngredienteDePrueba(
  t: TestContext,
): Promise<Ingrediente> {
  const ingrediente = await ingredientesRepository.create(datosAleatorios());
  borrarAlFinal(t, ingrediente.id_ingrediente);
  return ingrediente;
}
