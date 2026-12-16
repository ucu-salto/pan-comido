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

async function getProducciones(
  app: Awaited<ReturnType<typeof build>>,
  filtro?: string,
) {
  const res = await app.inject({
    url: filtro ? `/producciones?filtro=${filtro}` : "/producciones",
  });
  return {
    statusCode: res.statusCode,
    producciones: JSON.parse(res.payload) as Produccion[],
  };
}

function ids(producciones: Produccion[]): number[] {
  return producciones.map((p) => p.id_produccion);
}

test("GET /producciones?filtro=hoy incluye solo las de hoy", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const pasada = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, -1),
    fecha_inicio: new Date().toISOString(),
  });
  const deHoy = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });
  const futura = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, 1),
    fecha_inicio: new Date().toISOString(),
  });

  const { statusCode, producciones } = await getProducciones(app, "hoy");
  const lista = ids(producciones);

  assert.strictEqual(statusCode, 200);
  assert.strictEqual(lista.includes(deHoy.id_produccion), true);
  assert.strictEqual(lista.includes(pasada.id_produccion), false);
  assert.strictEqual(lista.includes(futura.id_produccion), false);
});

test("GET /producciones?filtro=pasadas incluye solo las anteriores a hoy", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const pasada = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, -1),
    fecha_inicio: new Date().toISOString(),
  });
  const deHoy = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });
  const futura = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, 1),
    fecha_inicio: new Date().toISOString(),
  });

  const { statusCode, producciones } = await getProducciones(app, "pasadas");
  const lista = ids(producciones);

  assert.strictEqual(statusCode, 200);
  assert.strictEqual(lista.includes(pasada.id_produccion), true);
  assert.strictEqual(lista.includes(deHoy.id_produccion), false);
  assert.strictEqual(lista.includes(futura.id_produccion), false);
});

// test("GET /producciones?filtro=futuras incluye solo las posteriores a hoy", async (t) => {
//   const app = await build(t);
//   const hoy = await fechaDeHoy();
//   const pasada = await crearProduccionDePrueba(t, {
//     fecha: sumarDias(hoy, -1),
//     fecha_inicio: new Date().toISOString(),
//   });
//   const deHoy = await crearProduccionDePrueba(t, {
//     fecha: hoy,
//     fecha_inicio: new Date().toISOString(),
//   });
//   const futura = await crearProduccionDePrueba(t, {
//     fecha: sumarDias(hoy, 1),
//     fecha_inicio: new Date().toISOString(),
//   });

//   const { statusCode, producciones } = await getProducciones(app, "futuras");
//   const lista = ids(producciones);

//   assert.strictEqual(statusCode, 200);
//   assert.strictEqual(lista.includes(futura.id_produccion), true);
//   assert.strictEqual(lista.includes(pasada.id_produccion), false);
//   assert.strictEqual(lista.includes(deHoy.id_produccion), false);
// });

test("GET /producciones sin filtro incluye las de hoy, pasadas y futuras", async (t) => {
  const app = await build(t);
  const hoy = await fechaDeHoy();
  const pasada = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, -1),
    fecha_inicio: new Date().toISOString(),
  });
  const deHoy = await crearProduccionDePrueba(t, {
    fecha: hoy,
    fecha_inicio: new Date().toISOString(),
  });
  const futura = await crearProduccionDePrueba(t, {
    fecha: sumarDias(hoy, 1),
    fecha_inicio: new Date().toISOString(),
  });

  const { statusCode, producciones } = await getProducciones(app);
  const lista = ids(producciones);

  assert.strictEqual(statusCode, 200);
  assert.strictEqual(lista.includes(pasada.id_produccion), true);
  assert.strictEqual(lista.includes(deHoy.id_produccion), true);
  assert.strictEqual(lista.includes(futura.id_produccion), true);
});

test("GET /producciones con filtro inválido devuelve 400", async (t) => {
  const app = await build(t);

  const { statusCode } = await getProducciones(app, "manana");

  assert.strictEqual(statusCode, 400);
});
