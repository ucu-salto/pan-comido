import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearProductoDePrueba, ID_INEXISTENTE } from "../productos-helper.ts";
import { productosRepository } from "../../src/repositories/productos-repository.ts";
import type { Producto } from "../../src/models/producto-model.ts";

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

test("PATCH /productos/:id_producto con activo false desactiva el producto", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: { activo: false },
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.activo, false);
  assert.notStrictEqual(producto.fecha_desactivado, null);
});

test("PATCH /productos/:id_producto con activo true activa el producto", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  await productosRepository.deactivate(creado.id_producto);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: { activo: true },
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.activo, true);
  assert.strictEqual(producto.fecha_desactivado, null);
});

test("PATCH /productos/:id_producto no cambia los otros datos", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: { activo: false },
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(producto.nombre, creado.nombre);
  assert.strictEqual(producto.descripcion, creado.descripcion);
});

test("PATCH /productos/:id_producto inexistente con activo false devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + ID_INEXISTENTE,
    headers: { authorization: "Bearer " + token },
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /productos/:id_producto inexistente con activo true devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + ID_INEXISTENTE,
    headers: { authorization: "Bearer " + token },
    payload: { activo: true },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /productos/:id_producto sin activo devuelve 400", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PATCH /productos/:id_producto sin token devuelve 401", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 401);
});

test("PATCH /productos/:id_producto con un panadero devuelve 403", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + tokenPanadero },
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 403);
});
