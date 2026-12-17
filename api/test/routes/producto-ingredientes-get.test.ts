import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearContextoDePrueba,
  crearRelacionDePrueba,
  ID_INEXISTENTE,
} from "../producto-ingredientes-helper.ts";
import type { ProductoIngredienteDetalle } from "../../src/models/producto-ingredientes-model.ts";

// Antes de los tests: login con el admin del seed para obtener el token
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

test("GET /productos/:id/ingredientes devuelve un array vacío sin relaciones", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);

  const res = await app.inject({
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), []);
});

test("GET /productos/:id/ingredientes devuelve la receta", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 25);

  const res = await app.inject({
    url: `/productos/${contexto.producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
  });
  const receta: ProductoIngredienteDetalle[] = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(receta, [
    {
      id_producto: contexto.producto.id_producto,
      id_ingrediente: contexto.ingrediente.id_ingrediente,
      nombre: contexto.ingrediente.nombre,
      cantidad: 25,
    },
  ]);
});

test("GET /productos/:id/ingredientes con producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: `/productos/${ID_INEXISTENTE}/ingredientes`,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(JSON.parse(res.payload).message, "Producto no encontrado");
});

test("GET /productos/:id/ingredientes con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/productos/abc/ingredientes",
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("GET /productos/:id/ingredientes sin token devuelve 401", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);

  const res = await app.inject({
    url: `/productos/${producto.id_producto}/ingredientes`,
  });

  assert.strictEqual(res.statusCode, 401);
});

test("GET /productos/:id/ingredientes con un panadero devuelve 200", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + tokenPanadero },
  });

  assert.strictEqual(res.statusCode, 200);
});

test("GET /productos/:id/ingredientes con un cliente devuelve 403", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + tokenCliente },
  });

  assert.strictEqual(res.statusCode, 403);
});
