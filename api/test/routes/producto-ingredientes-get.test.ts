import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearContextoDePrueba,
  crearRelacionDePrueba,
  ID_INEXISTENTE,
} from "../producto-ingredientes-helper.ts";
import type { ProductoIngredienteDetalle } from "../../src/models/producto-ingredientes-model.ts";

test("GET /productos/:id/ingredientes devuelve un array vacío sin relaciones", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);

  const res = await app.inject({
    url: `/productos/${producto.id_producto}/ingredientes`,
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), []);
});

test("GET /productos/:id/ingredientes devuelve la receta", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 25);

  const res = await app.inject({
    url: `/productos/${contexto.producto.id_producto}/ingredientes`,
  });
  const receta: ProductoIngredienteDetalle[] = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(receta, [
    {
      id_producto: contexto.producto.id_producto,
      id_ingrediente: contexto.ingrediente.id_ingrediente,
      nombre: contexto.ingrediente.nombre,
      cantidad: 25,
    },
  ]);
});

test("GET /productos/:id/ingredientes con producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: `/productos/${ID_INEXISTENTE}/ingredientes`,
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(JSON.parse(res.payload).message, "Producto no encontrado");
});

test("GET /productos/:id/ingredientes con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/productos/abc/ingredientes" });

  assert.strictEqual(res.statusCode, 400);
});
