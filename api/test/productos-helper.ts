import { randomBytes } from "node:crypto";
import type { TestContext } from "./helper.ts";
import type {
  Producto,
  ProductoInput,
} from "../src/models/producto-model.ts";
import { productosRepository } from "../src/repositories/productos-repository.ts";

export const ID_INEXISTENTE = 999999999;

// Datos de un producto de prueba con nombre aleatorio.
export function datosAleatorios(): ProductoInput {
  const aleatorio: string = randomBytes(10).toString("hex");
  return {
    nombre: "Producto " + aleatorio,
    descripcion: "producto de prueba",
    peso_masa_pronta: 1750,
    peso_unitario: 100,
    precio_unitario: 10,
    cantidad_por_lata: 20,
  };
}

export function borrarAlFinal(t: TestContext, id_producto: number) {
  t.after(async () => {
    await productosRepository.delete(id_producto);
  });
}

export async function crearProductoDePrueba(
  t: TestContext,
): Promise<Producto> {
  const producto = await productosRepository.create(datosAleatorios());
  borrarAlFinal(t, producto.id_producto);
  return producto;
}
