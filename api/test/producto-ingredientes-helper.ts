import { randomBytes } from "node:crypto";
import type { TestContext } from "./helper.ts";
import type { Ingrediente } from "../src/models/ingredientes-models.ts";
import type { Producto } from "../src/models/producto-model.ts";
import type { ProductoIngrediente } from "../src/models/producto-ingredientes-model.ts";
import { ingredientesRepository } from "../src/repositories/ingredientes-repository.ts";
import { productoIngredientesRepository } from "../src/repositories/producto-ingredientes-repository.ts";
import { productosRepository } from "../src/repositories/productos-repository.ts";

export const ID_INEXISTENTE = 999999999;

export type ContextoProductoIngrediente = {
  producto: Producto;
  ingrediente: Ingrediente;
};

export async function crearContextoDePrueba(
  t: TestContext,
): Promise<ContextoProductoIngrediente> {
  const aleatorio = randomBytes(8).toString("hex");

  const producto = await productosRepository.create({
    nombre: `Producto ${aleatorio}`,
    descripcion: "producto de prueba",
    peso_masa_pronta: 1000,
    peso_unitario: 100,
    precio_unitario: 10,
    cantidad_por_lata: 10,
  });

  const ingrediente = await ingredientesRepository.create({
    nombre: `Ingrediente ${aleatorio}`,
  });

  t.after(async () => {
    const relaciones = await productoIngredientesRepository.getByProducto(
      producto.id_producto,
    );
    for (const relacion of relaciones) {
      await productoIngredientesRepository.delete(
        producto.id_producto,
        relacion.id_ingrediente,
      );
    }
    await productosRepository.delete(producto.id_producto);
    await ingredientesRepository.delete(ingrediente.id_ingrediente);
  });

  return { producto, ingrediente };
}

export async function crearRelacionDePrueba(
  contexto: ContextoProductoIngrediente,
  cantidad = 10,
): Promise<ProductoIngrediente> {
  return await productoIngredientesRepository.create(
    contexto.producto.id_producto,
    {
      id_ingrediente: contexto.ingrediente.id_ingrediente,
      cantidad,
    },
  );
}
