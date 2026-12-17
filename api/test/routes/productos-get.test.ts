import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearProductoDePrueba, ID_INEXISTENTE } from "../productos-helper.ts";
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

test("GET /productos devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/productos",
    headers: { authorization: "Bearer " + token },
  });
  const productos = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(Array.isArray(productos), true);
});

test("GET /productos incluye al producto recien creado", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    url: "/productos",
    headers: { authorization: "Bearer " + token },
  });
  const productos: Producto[] = JSON.parse(res.payload);
  const encontrado = productos.find(
    (p) => p.id_producto === creado.id_producto,
  );

  assert.strictEqual(encontrado?.nombre, creado.nombre);
});

test("GET /productos viene ordenado por id_producto", async (t) => {
  const app = await build(t);
  await crearProductoDePrueba(t);
  await crearProductoDePrueba(t);

  const res = await app.inject({
    url: "/productos",
    headers: { authorization: "Bearer " + token },
  });
  const productos: Producto[] = JSON.parse(res.payload);

  for (let i = 1; i < productos.length; i++) {
    assert.strictEqual(
      productos[i].id_producto > productos[i - 1].id_producto,
      true,
    );
  }
});

test("GET /productos/:id_producto devuelve el producto", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.id_producto, creado.id_producto);
  assert.strictEqual(producto.nombre, creado.nombre);
  assert.strictEqual(producto.precio_unitario, 10);
});

test("GET /productos/:id_producto de un producto nuevo esta activo", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(producto.activo, true);
  assert.strictEqual(producto.fecha_desactivado, null);
});

test("GET /productos/:id_producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/productos/" + ID_INEXISTENTE,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("GET /productos/:id_producto con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/productos/abc",
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("GET /productos sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/productos",
  });

  assert.strictEqual(res.statusCode, 401);
});

test("GET /productos con un cliente devuelve 200", async (t) => {
  const app = await build(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    url: "/productos",
    headers: { authorization: "Bearer " + tokenCliente },
  });

  assert.strictEqual(res.statusCode, 200);
});

test("GET /productos/:id_producto sin token devuelve 401", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    url: "/productos/" + creado.id_producto,
  });

  assert.strictEqual(res.statusCode, 401);
});

test("GET /productos/:id_producto con un panadero devuelve 200", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + tokenPanadero },
  });

  assert.strictEqual(res.statusCode, 200);
});
