import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import {
  crearProduccionDePrueba,
  fechaAleatoria,
  ID_INEXISTENTE,
  sumarDias,
} from "../../producciones-helper.ts";
import type { Produccion } from "../../../src/models/produccion-model.ts";
import { produccionesRepository } from "../../../src/repositories/producciones-repository.ts";

// Token de admin del seed para las rutas protegidas
let token: string;

before(async () => {
  const app = await build({ after: test.after });
  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "admin", password: "5678" },
  });
  token = JSON.parse(res.payload).token;
});

// test("PUT /producciones/:id modifica todos los campos", async (t) => {
//   const app = await build(t);
//   const fecha = await fechaAleatoria();
//   const creada = await crearProduccionDePrueba(t, { fecha });
//   const nuevaFecha = sumarDias(fecha, 1);
//   const fechaInicio = "2032-01-01T08:00:00.000Z";
//   const fechaFin = "2032-01-01T09:00:00.000Z";

//   const res = await app.inject({
//     method: "PUT",
//     url: `/producciones/${creada.id_produccion}`,
//     payload: {
//       fecha: nuevaFecha,
//       inicio: 2,
//       fecha_inicio: fechaInicio,
//       fecha_fin: fechaFin,
//     },
//   });
//   const actualizada: Produccion = JSON.parse(res.payload);
//   const enBD = await produccionesRepository.getById(creada.id_produccion);

//   assert.strictEqual(res.statusCode, 200);
//   assert.strictEqual(actualizada.inicio, 2);
//   assert.strictEqual(actualizada.abierta, false);
//   assert.strictEqual(
//     new Date(actualizada.fecha).toISOString().slice(0, 10),
//     nuevaFecha,
//   );
//   assert.ok(actualizada.fecha_inicio);
//   assert.ok(actualizada.fecha_fin);
//   assert.ok(enBD);
//   assert.strictEqual(enBD.inicio, 2);
//   assert.strictEqual(
//     new Date(enBD.fecha).toISOString().slice(0, 10),
//     nuevaFecha,
//   );
//   assert.strictEqual(
//     new Date(actualizada.fecha_inicio).getTime(),
//     new Date(enBD.fecha_inicio as string).getTime(),
//   );
//   assert.strictEqual(
//     new Date(actualizada.fecha_fin).getTime(),
//     new Date(enBD.fecha_fin as string).getTime(),
//   );
// });

// test("PUT /producciones/:id mantiene los campos no enviados", async (t) => {
//   const app = await build(t);
//   const fecha = await fechaAleatoria();
//   const fechaInicio = "2032-02-01T08:00:00.000Z";
//   const creada = await crearProduccionDePrueba(t, {
//     fecha,
//     fecha_inicio: fechaInicio,
//   });

//   const res = await app.inject({
//     method: "PUT",
//     url: `/producciones/${creada.id_produccion}`,
//     payload: { inicio: 3 },
//   });
//   const actualizada: Produccion = JSON.parse(res.payload);

//   assert.strictEqual(res.statusCode, 200);
//   assert.strictEqual(actualizada.inicio, 3);
//   assert.strictEqual(actualizada.abierta, false);
//   assert.strictEqual(
//     new Date(actualizada.fecha).toISOString().slice(0, 10),
//     fecha,
//   );
//   assert.ok(actualizada.fecha_inicio);
//   assert.ok(creada.fecha_inicio);
//   assert.strictEqual(
//     new Date(actualizada.fecha_inicio).getTime(),
//     new Date(creada.fecha_inicio as string).getTime(),
//   );
//   assert.strictEqual(actualizada.fecha_fin, null);
// });

// test("PUT /producciones/:id con fecha_inicio null reabre la producción", async (t) => {
//   const app = await build(t);
//   const creada = await crearProduccionDePrueba(t, {
//     fecha: await fechaAleatoria(),
//     fecha_inicio: "2032-03-01T08:00:00.000Z",
//   });

//   const res = await app.inject({
//     method: "PUT",
//     url: `/producciones/${creada.id_produccion}`,
//     payload: { fecha_inicio: null },
//   });
//   const actualizada: Produccion = JSON.parse(res.payload);

//   assert.strictEqual(res.statusCode, 200);
//   assert.strictEqual(creada.abierta, false);
//   assert.strictEqual(actualizada.fecha_inicio, null);
//   assert.strictEqual(actualizada.abierta, true);
// });

// test("PUT /producciones/:id sin campos mantiene la producción", async (t) => {
//   const app = await build(t);
//   const creada = await crearProduccionDePrueba(t);

//   const res = await app.inject({
//     method: "PUT",
//     url: `/producciones/${creada.id_produccion}`,
//     payload: {},
//   });
//   const actualizada: Produccion = JSON.parse(res.payload);

//   assert.strictEqual(res.statusCode, 200);
//   assert.strictEqual(actualizada.inicio, creada.inicio);
//   assert.strictEqual(actualizada.numero, creada.numero);
//   assert.strictEqual(
//     new Date(actualizada.fecha).toISOString(),
//     new Date(creada.fecha).toISOString(),
//   );
// });

test("PUT /producciones/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${ID_INEXISTENTE}`,
    payload: { inicio: 2 },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Producción no encontrada",
  );
});

test("PUT /producciones/:id con inicio inválido devuelve 400", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${creada.id_produccion}`,
    payload: { inicio: 0 },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /producciones/:id con fecha inválida devuelve 400", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${creada.id_produccion}`,
    payload: { fecha: "no-es-una-fecha" },
  });

  assert.strictEqual(res.statusCode, 400);
});


test("PUT /producciones sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/producciones/1",
    payload: {},
  });

  assert.strictEqual(res.statusCode, 401);
});

// Sin token 401, con cliente 403.
test("PUT /producciones con un cliente devuelve 403", async (t) => {
  const app = await build(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "PUT",
    url: "/producciones/1",
    headers: { authorization: "Bearer " + tokenCliente },
    payload: {},
  });

  assert.strictEqual(res.statusCode, 403);
});
