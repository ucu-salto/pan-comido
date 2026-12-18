import { test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import { crearProduccionDePrueba, ID_INEXISTENTE } from "../../producciones-helper.ts";

test("GET /producciones/:id/pedidos devuelve los pedidos de la producción", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "GET",
    url: "/producciones/1/pedidos",
  });

  assert.strictEqual(res.statusCode, 200);
  const pedidos = JSON.parse(res.payload);
  assert.ok(Array.isArray(pedidos));
  assert.ok(pedidos.length > 0);
  assert.ok(pedidos.every((p: any) => p.id_produccion === 1));
});

test("GET /producciones/:id/pedidos devuelve [] si la producción no tiene pedidos", async (t) => {
  const app = await build(t);
  const produccion = await crearProduccionDePrueba(t);

  const res = await app.inject({
    method: "GET",
    url: `/producciones/${produccion.id_produccion}/pedidos`,
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), []);
});

test("GET /producciones/:id/pedidos con producción inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "GET",
    url: `/producciones/${ID_INEXISTENTE}/pedidos`,
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Producción no encontrada",
  );
});
