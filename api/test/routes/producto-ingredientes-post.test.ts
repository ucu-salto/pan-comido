import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearContextoDePrueba,
  crearRelacionDePrueba,
  ID_INEXISTENTE,
} from "../producto-ingredientes-helper.ts";
import type { ProductoIngrediente } from "../../src/models/producto-ingredientes-model.ts";
import { productoIngredientesRepository } from "../../src/repositories/producto-ingredientes-repository.ts";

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

test("POST /productos/:id/ingredientes agrega el ingrediente", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: {
      id_ingrediente: ingrediente.id_ingrediente,
      cantidad: 25,
    },
  });
  const relacion: ProductoIngrediente = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 201);
  assert.deepStrictEqual(relacion, {
    id_producto: producto.id_producto,
    id_ingrediente: ingrediente.id_ingrediente,
    cantidad: 25,
  });
  assert.deepStrictEqual(
    await productoIngredientesRepository.getByIds(
      producto.id_producto,
      ingrediente.id_ingrediente,
    ),
    relacion,
  );
});

test("POST /productos/:id/ingredientes con producto inexistente devuelve 404", async (t) => {
  const app = await build(t);
  const { ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${ID_INEXISTENTE}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: {
      id_ingrediente: ingrediente.id_ingrediente,
      cantidad: 10,
    },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(JSON.parse(res.payload).message, "Producto no encontrado");
});

test("POST /productos/:id/ingredientes con ingrediente inexistente devuelve 404", async (t) => {
  const app = await build(t);
  const { producto } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: {
      id_ingrediente: ID_INEXISTENTE,
      cantidad: 10,
    },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(JSON.parse(res.payload).message, "Elemento no encontrado");
});

test("POST /productos/:id/ingredientes duplicado devuelve 409", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 10);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${contexto.producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: {
      id_ingrediente: contexto.ingrediente.id_ingrediente,
      cantidad: 20,
    },
  });

  assert.strictEqual(res.statusCode, 409);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "El ingrediente ya está asociado al producto",
  );
});

test("POST /productos/:id/ingredientes sin cantidad devuelve 400", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: { id_ingrediente: ingrediente.id_ingrediente },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /productos/:id/ingredientes con cantidad inválida devuelve 400", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + token },
    payload: {
      id_ingrediente: ingrediente.id_ingrediente,
      cantidad: 0,
    },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /productos/:id/ingredientes sin token devuelve 401", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    payload: { id_ingrediente: ingrediente.id_ingrediente, cantidad: 10 },
  });

  assert.strictEqual(res.statusCode, 401);
});

test("POST /productos/:id/ingredientes con un panadero devuelve 403", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "POST",
    url: `/productos/${producto.id_producto}/ingredientes`,
    headers: { authorization: "Bearer " + tokenPanadero },
    payload: { id_ingrediente: ingrediente.id_ingrediente, cantidad: 10 },
  });

  assert.strictEqual(res.statusCode, 403);
});
