import { test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import { myPool } from "../../../src/db/database.ts";
import {
  crearProduccionDePrueba,
  sumarDias,
} from "../../producciones-helper.ts";
import type { Produccion } from "../../../src/models/produccion-model.ts";

// Se lee la fecha desde PostgreSQL para que coincida con CURRENT_DATE.
async function fechaDeHoy(): Promise<string> {
  const res = await myPool.query<{ fecha: string }>(
    "SELECT to_char(CURRENT_DATE, 'YYYY-MM-DD') AS fecha",
  );
  return res.rows[0].fecha;
}

async function getActuales(app: Awaited<ReturnType<typeof build>>) {
  const res = await app.inject({ url: "/producciones/actuales" });
  return {
    statusCode: res.statusCode,
    producciones: JSON.parse(res.payload) as Produccion[],
  };
}

test("GET /producciones/actuales devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const { statusCode, producciones } = await getActuales(app);

  assert.strictEqual(statusCode, 200);
  assert.strictEqual(Array.isArray(producciones), true);
});

test("GET /producciones/actuales incluye las producciones de hoy", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const creada = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });

  const { statusCode, producciones } = await getActuales(app);
  const encontrada = producciones.find(
    (p) => p.id_produccion === creada.id_produccion,
  );

  assert.strictEqual(statusCode, 200);
  assert.ok(encontrada);
  assert.strictEqual(encontrada.numero, creada.numero);
});

test("GET /producciones/actuales excluye las producciones de otras fechas", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const ayer = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, -1),
    fecha_inicio: new Date().toISOString(),
  });
  const manana = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, 1),
    fecha_inicio: new Date().toISOString(),
  });
  const deHoy = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });

  const { statusCode, producciones } = await getActuales(app);
  const ids = producciones.map((p) => p.id_produccion);

  assert.strictEqual(statusCode, 200);
  assert.strictEqual(ids.includes(deHoy.id_produccion), true);
  assert.strictEqual(ids.includes(ayer.id_produccion), false);
  assert.strictEqual(ids.includes(manana.id_produccion), false);
});

test("GET /producciones/actuales ordena por número ascendente", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const primera = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });
  const segunda = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });

  const { producciones } = await getActuales(app);
  const ids = producciones.map((p) => p.id_produccion);
  const indicePrimera = ids.indexOf(primera.id_produccion);
  const indiceSegunda = ids.indexOf(segunda.id_produccion);

  assert.ok(indicePrimera >= 0);
  assert.ok(indiceSegunda >= 0);
  assert.strictEqual(indicePrimera < indiceSegunda, true);
});
