import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearIngredienteDePrueba,
  ID_FUERA_DE_RANGO,
  ID_INEXISTENTE,
} from "../ingredientes-helper.ts";
import type { Ingrediente } from "../../src/models/ingredientes-models.ts";

test("GET /ingredientes devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/Ingredientes" });
  const ingredientes = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(Array.isArray(ingredientes), true);
});

test("GET /ingredientes incluye al ingrediente recien creado", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);

  const res = await app.inject({ url: "/Ingredientes" });
  const ingredientes: Ingrediente[] = JSON.parse(res.payload);
  const encontrado = ingredientes.find(
    (i) => i.id_ingrediente === creado.id_ingrediente,
  );

  assert.deepStrictEqual(encontrado, creado);
});

test("GET /ingredientes devuelve los campos del schema", async (t) => {
  const app = await build(t);
  await crearIngredienteDePrueba(t);

  const res = await app.inject({ url: "/Ingredientes" });
  const ingredientes: Ingrediente[] = JSON.parse(res.payload);

  assert.deepStrictEqual(Object.keys(ingredientes[0]).sort(), [
    "id_ingrediente",
    "nombre",
  ]);
});

test("GET /ingredientes viene ordenado por id_ingrediente", async (t) => {
  const app = await build(t);
  await crearIngredienteDePrueba(t);
  await crearIngredienteDePrueba(t);

  const res = await app.inject({ url: "/Ingredientes" });
  const ingredientes: Ingrediente[] = JSON.parse(res.payload);

  for (let i = 1; i < ingredientes.length; i++) {
    assert.strictEqual(
      ingredientes[i].id_ingrediente > ingredientes[i - 1].id_ingrediente,
      true,
    );
  }
});

test("GET /ingredientes/:id_ingrediente devuelve el ingrediente", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);

  const res = await app.inject({
    url: "/Ingredientes/" + creado.id_ingrediente,
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), creado);
});

test("GET /ingredientes/:id_ingrediente inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/Ingredientes/" + ID_INEXISTENTE });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Ingrediente no encontrado",
  );
});

test("GET /ingredientes/:id_ingrediente con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/Ingredientes/abc" });

  assert.strictEqual(res.statusCode, 400);
});

test("GET /ingredientes/:id_ingrediente fuera del rango de int4 devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/Ingredientes/" + ID_FUERA_DE_RANGO });

  assert.strictEqual(res.statusCode, 400);
});

test("GET /ingredientes/:id_ingrediente con 0 devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/Ingredientes/0" });

  assert.strictEqual(res.statusCode, 400);
});
