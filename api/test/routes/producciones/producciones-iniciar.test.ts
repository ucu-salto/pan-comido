import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import { myPool } from "../../../src/db/database.ts";
import { produccionesRepository } from "../../../src/repositories/producciones-repository.ts";
import {
  crearProduccionDePrueba,
  fechaAleatoria,
  ID_INEXISTENTE,
} from "../../producciones-helper.ts";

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

const auth = () => ({ authorization: "Bearer " + token });

test("PUT permite iniciar una producción abierta del día actual", async (t) => {
  const app = await build(t);
  const abierta = await myPool.query<{ id_produccion: number }>(
    `SELECT id_produccion FROM produccion
      WHERE fecha = CURRENT_DATE AND fecha_inicio IS NULL
      ORDER BY id_produccion LIMIT 1`,
  );
  assert.ok(abierta.rows.length > 0, "No hay producción abierta para hoy");

  const id = abierta.rows[0].id_produccion;
  const estados = await myPool.query(
    "SELECT id_pedido, estado FROM pedidos WHERE id_produccion = $1",
    [id],
  );

  // Dejar la producción y sus pedidos como estaban, aunque falle el test.
  t.after(async () => {
    await produccionesRepository.update(id, { fecha_inicio: null });
    for (const p of estados.rows) {
      await myPool.query("UPDATE pedidos SET estado = $1 WHERE id_pedido = $2", [
        p.estado,
        p.id_pedido,
      ]);
    }
  });

  const res = await app.inject({
    method: "PUT",
    url: `/producciones/${id}`,
    headers: auth(),
    payload: { fecha_inicio: new Date().toISOString() },
  });

  assert.strictEqual(res.statusCode, 200);
  assert.ok(JSON.parse(res.payload).fecha_inicio);
});

test("PUT no permite iniciar una producción futura", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: `/producciones/${creada.id_produccion}`,
    headers: auth(),
    payload: { fecha_inicio: new Date().toISOString() },
  });

  assert.strictEqual(res.statusCode, 409);
  assert.match(JSON.parse(res.payload).message, /día actual.*abierta/);
});

test("PUT no permite reiniciar una producción ya iniciada", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t, {
    fecha: await fechaAleatoria(),
    fecha_inicio: "2032-01-01T08:00:00.000Z",
  });

  const res = await app.inject({
    method: "PUT",
    url: `/producciones/${creada.id_produccion}`,
    headers: auth(),
    payload: { fecha_inicio: new Date().toISOString() },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT con fecha_inicio null reabre una producción (abortar)", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t, {
    fecha: await fechaAleatoria(),
    fecha_inicio: "2032-01-01T08:00:00.000Z",
  });

  const res = await app.inject({
    method: "PUT",
    url: `/producciones/${creada.id_produccion}`,
    headers: auth(),
    payload: { fecha_inicio: null },
  });

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(JSON.parse(res.payload).fecha_inicio, null);
});

test("PUT para iniciar producción inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: `/producciones/${ID_INEXISTENTE}`,
    headers: auth(),
    payload: { fecha_inicio: new Date().toISOString() },
  });

  assert.strictEqual(res.statusCode, 404);
});
