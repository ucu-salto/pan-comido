import { test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import {
  borrarAlFinal,
  crearProduccionDePrueba,
  fechaAleatoria,
} from "../../producciones-helper.ts";
import type { Produccion } from "../../../src/models/produccion-model.ts";
import { produccionesRepository } from "../../../src/repositories/producciones-repository.ts";

// test("POST /producciones crea una producción con valores por defecto", async (t) => {
//   const app = await build(t);
//   const fecha = await fechaAleatoria();

//   const res = await app.inject({
//     method: "POST",
//     url: "/producciones",
//     payload: { fecha },
//   });
//   const creada: Produccion = JSON.parse(res.payload);
//   borrarAlFinal(t, creada.id_produccion);

//   assert.strictEqual(res.statusCode, 201);
//   assert.ok(creada.id_produccion > 0);
//   assert.ok(creada.numero >= 1);
//   assert.strictEqual(creada.inicio, 1);
//   assert.strictEqual(creada.abierta, true);
//   assert.strictEqual(creada.fecha_inicio, null);
//   assert.strictEqual(creada.fecha_fin, null);
//   assert.strictEqual(new Date(creada.fecha).toISOString().slice(0, 10), fecha);
// });

test("POST /producciones incrementa el número para la misma fecha", async (t) => {
  const app = await build(t);
  const fecha = await fechaAleatoria();
  const primera = await crearProduccionDePrueba(t, {
    fecha,
    fecha_inicio: new Date().toISOString(),
  });

  const res = await app.inject({
    method: "POST",
    url: "/producciones",
    payload: { fecha, fecha_inicio: new Date().toISOString() },
  });
  const segunda: Produccion = JSON.parse(res.payload);
  borrarAlFinal(t, segunda.id_produccion);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(segunda.fecha, new Date(primera.fecha).toISOString());
  assert.strictEqual(segunda.numero, primera.numero + 1);
});

test("POST /producciones guarda inicio y fechas enviadas", async (t) => {
  const app = await build(t);
  const fecha = await fechaAleatoria();
  const fechaInicio = "2032-01-01T08:00:00.000Z";
  const fechaFin = "2032-01-01T09:00:00.000Z";

  const res = await app.inject({
    method: "POST",
    url: "/producciones",
    payload: {
      fecha,
      inicio: 2,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
    },
  });
  const creada: Produccion = JSON.parse(res.payload);
  borrarAlFinal(t, creada.id_produccion);
  const enBD = await produccionesRepository.getById(creada.id_produccion);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(creada.inicio, 2);
  assert.strictEqual(creada.abierta, false);
  assert.ok(creada.fecha_inicio);
  assert.ok(creada.fecha_fin);
  assert.ok(enBD);
  assert.strictEqual(
    new Date(creada.fecha_inicio).getTime(),
    new Date(enBD.fecha_inicio as string).getTime(),
  );
  assert.strictEqual(
    new Date(creada.fecha_fin).getTime(),
    new Date(enBD.fecha_fin as string).getTime(),
  );
});

test("POST /producciones sin fecha devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/producciones",
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /producciones con fecha inválida devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/producciones",
    payload: { fecha: "no-es-una-fecha" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /producciones con inicio inválido devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/producciones",
    payload: { fecha: await fechaAleatoria(), inicio: 0 },
  });

  assert.strictEqual(res.statusCode, 400);
});
