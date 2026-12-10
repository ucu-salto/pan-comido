import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearIngredienteDePrueba,
  datosAleatorios,
  ID_FUERA_DE_RANGO,
  ID_INEXISTENTE,
} from "../ingredientes-helper.ts";
import { ingredientesRepository } from "../../src/repositories/ingredientes-repository.ts";
import type { Ingrediente } from "../../src/models/ingredientes-models.ts";

test("PUT /ingredientes/:id_ingrediente devuelve 200 y el ingrediente modificado", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);
  const nuevosDatos = datosAleatorios();

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + creado.id_ingrediente,
    payload: nuevosDatos,
  });
  const modificado: Ingrediente = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(modificado, {
    id_ingrediente: creado.id_ingrediente,
    nombre: nuevosDatos.nombre,
  });
});

test("PUT /ingredientes/:id_ingrediente guarda el cambio en la base", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);
  const nuevosDatos = datosAleatorios();

  await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + creado.id_ingrediente,
    payload: nuevosDatos,
  });
  const enBase = await ingredientesRepository.getById(creado.id_ingrediente);

  assert.strictEqual(enBase?.nombre, nuevosDatos.nombre);
});

test("PUT /ingredientes/:id_ingrediente no afecta a otros ingredientes", async (t) => {
  const app = await build(t);
  const aModificar = await crearIngredienteDePrueba(t);
  const aConservar = await crearIngredienteDePrueba(t);

  await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + aModificar.id_ingrediente,
    payload: datosAleatorios(),
  });
  const enBase = await ingredientesRepository.getById(
    aConservar.id_ingrediente,
  );

  assert.deepStrictEqual(enBase, aConservar);
});

test("PUT /ingredientes/:id_ingrediente inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + ID_INEXISTENTE,
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Ingrediente no encontrado",
  );
});

test("PUT /ingredientes/:id_ingrediente con nombre vacio devuelve 400", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + creado.id_ingrediente,
    payload: { nombre: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /ingredientes/:id_ingrediente con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/abc",
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /ingredientes/:id_ingrediente con nombre de solo espacios devuelve 400", async (t) => {
  const app = await build(t);
  const creado = await crearIngredienteDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + creado.id_ingrediente,
    payload: { nombre: "   " },
  });
  const enBase = await ingredientesRepository.getById(creado.id_ingrediente);

  assert.strictEqual(res.statusCode, 400);
  assert.deepStrictEqual(enBase, creado);
});

test("PUT /ingredientes/:id_ingrediente fuera del rango de int4 devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/Ingredientes/" + ID_FUERA_DE_RANGO,
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 400);
});
