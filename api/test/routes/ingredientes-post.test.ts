import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { borrarAlFinal, datosAleatorios } from "../ingredientes-helper.ts";
import { ingredientesRepository } from "../../src/repositories/ingredientes-repository.ts";
import type { Ingrediente } from "../../src/models/ingredientes-models.ts";

test("POST /ingredientes devuelve 201 y el ingrediente creado", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/ingredientes",
    payload: datos,
  });
  const creado: Ingrediente = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_ingrediente);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(creado.nombre, datos.nombre);
  assert.strictEqual(Number.isInteger(creado.id_ingrediente), true);
});

test("POST /ingredientes guarda el ingrediente en la base", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/ingredientes",
    payload: datos,
  });
  const creado: Ingrediente = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_ingrediente);
  const enBase = await ingredientesRepository.getById(creado.id_ingrediente);

  assert.deepStrictEqual(enBase, creado);
});

test("POST /ingredientes sin nombre devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/ingredientes",
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /ingredientes con nombre vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/ingredientes",
    payload: { nombre: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /ingredientes con nombre de solo espacios devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/ingredientes",
    payload: { nombre: "   " },
  });

  assert.strictEqual(res.statusCode, 400);
});
