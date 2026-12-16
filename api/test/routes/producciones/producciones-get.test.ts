import { test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import {
  crearProduccionDePrueba,
  fechaAleatoria,
  ID_INEXISTENTE,
  sumarDias,
} from "../../producciones-helper.ts";
import type { Produccion } from "../../../src/models/produccion-model.ts";

function iso(fecha: string | Date): string {
  return new Date(fecha).toISOString();
}

test("GET /producciones devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/producciones" });
  const producciones = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(Array.isArray(producciones), true);
});

test("GET /producciones incluye la producción recién creada", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const res = await app.inject({ url: "/producciones" });
  const producciones: Produccion[] = JSON.parse(res.payload);
  const encontrada = producciones.find(
    (p) => p.id_produccion === creada.id_produccion,
  );

  assert.ok(encontrada);
  assert.strictEqual(encontrada.numero, creada.numero);
  assert.strictEqual(encontrada.inicio, creada.inicio);
  assert.strictEqual(encontrada.abierta, creada.abierta);
  assert.strictEqual(encontrada.fecha, iso(creada.fecha));
});

// test("GET /producciones ordena por fecha descendente", async (t) => {
//   const app = await build(t);
//   const fechaBase = await fechaAleatoria();
//   const anterior = await crearProduccionDePrueba(t, { fecha: fechaBase });
//   const posterior = await crearProduccionDePrueba(t, {
//     fecha: sumarDias(fechaBase, 1),
//   });

//   const res = await app.inject({ url: "/producciones" });
//   const producciones: Produccion[] = JSON.parse(res.payload);
//   const indicePosterior = producciones.findIndex(
//     (p) => p.id_produccion === posterior.id_produccion,
//   );
//   const indiceAnterior = producciones.findIndex(
//     (p) => p.id_produccion === anterior.id_produccion,
//   );

//   assert.ok(indicePosterior >= 0);
//   assert.ok(indiceAnterior >= 0);
//   assert.strictEqual(indicePosterior < indiceAnterior, true);
// });

test("GET /producciones/:id devuelve la producción", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const res = await app.inject({
    url: `/producciones/${creada.id_produccion}`,
  });
  const produccion: Produccion = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(produccion.id_produccion, creada.id_produccion);
  assert.strictEqual(produccion.numero, creada.numero);
  assert.strictEqual(produccion.inicio, creada.inicio);
  assert.strictEqual(produccion.abierta, creada.abierta);
  assert.strictEqual(produccion.fecha, iso(creada.fecha));
});

test("GET /producciones/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: `/producciones/${ID_INEXISTENTE}`,
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Producción no encontrada",
  );
});

test("GET /producciones/:id con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/producciones/abc" });

  assert.strictEqual(res.statusCode, 400);
});
