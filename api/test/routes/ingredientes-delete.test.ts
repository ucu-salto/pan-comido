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

test("DELETE /ingredientes/:id_ingrediente devuelve 204", async (t) => {
  const app = await build(t);
  const ingrediente = await ingredientesRepository.create(datosAleatorios());

  const res = await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ingrediente.id_ingrediente,
  });

  assert.strictEqual(res.statusCode, 204);
});

test("DELETE /ingredientes/:id_ingrediente elimina al ingrediente de la base", async (t) => {
  const app = await build(t);
  const ingrediente = await ingredientesRepository.create(datosAleatorios());

  await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ingrediente.id_ingrediente,
  });
  const enBase = await ingredientesRepository.getById(
    ingrediente.id_ingrediente,
  );

  assert.strictEqual(enBase, null);
});

test("DELETE /ingredientes/:id_ingrediente saca al ingrediente del listado", async (t) => {
  const app = await build(t);
  const ingrediente = await ingredientesRepository.create(datosAleatorios());

  await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ingrediente.id_ingrediente,
  });
  const res = await app.inject({ url: "/ingredientes" });
  const ingredientes: Ingrediente[] = JSON.parse(res.payload);
  const encontrado = ingredientes.find(
    (i) => i.id_ingrediente === ingrediente.id_ingrediente,
  );

  assert.strictEqual(encontrado, undefined);
});

test("DELETE /ingredientes/:id_ingrediente no afecta a otros ingredientes", async (t) => {
  const app = await build(t);
  const aBorrar = await ingredientesRepository.create(datosAleatorios());
  const aConservar = await crearIngredienteDePrueba(t);

  await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + aBorrar.id_ingrediente,
  });
  const enBase = await ingredientesRepository.getById(
    aConservar.id_ingrediente,
  );

  assert.deepStrictEqual(enBase, aConservar);
});

test("DELETE /ingredientes/:id_ingrediente dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const ingrediente = await ingredientesRepository.create(datosAleatorios());

  const primera = await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ingrediente.id_ingrediente,
  });
  const segunda = await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ingrediente.id_ingrediente,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /ingredientes/:id_ingrediente inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ID_INEXISTENTE,
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Ingrediente no encontrado",
  );
});

test("DELETE /ingredientes/:id_ingrediente con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/ingredientes/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});

test("DELETE /ingredientes/:id_ingrediente fuera del rango de int4 devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/ingredientes/" + ID_FUERA_DE_RANGO,
  });

  assert.strictEqual(res.statusCode, 400);
});
