import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearProductoDePrueba,
  datosAleatorios,
  ID_INEXISTENTE,
} from "../productos-helper.ts";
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

test("PUT /productos/:id_producto devuelve 200 y el producto modificado", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const nuevosDatos = { ...datosAleatorios(), precio_unitario: 25 };

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: nuevosDatos,
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.id_producto, creado.id_producto);
  assert.strictEqual(producto.nombre, nuevosDatos.nombre);
  assert.strictEqual(producto.precio_unitario, 25);
});

test("PUT /productos/:id_producto guarda los cambios en la base", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const nuevosDatos = datosAleatorios();

  await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: nuevosDatos,
  });
  const enBase = await productosRepository.getById(creado.id_producto);

  assert.strictEqual(enBase?.nombre, nuevosDatos.nombre);
});

test("PUT /productos/:id_producto sin descripcion la deja en null", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const { descripcion, ...nuevosDatos } = datosAleatorios();

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: nuevosDatos,
  });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.descripcion, null);
});

test("PUT /productos/:id_producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + ID_INEXISTENTE,
    headers: { authorization: "Bearer " + token },
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PUT /productos/:id_producto con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/abc",
    headers: { authorization: "Bearer " + token },
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /productos/:id_producto con datos incompletos devuelve 400", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: { nombre: "incompleto" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /productos/:id_producto con el nombre de otro producto devuelve 409", async (t) => {
  const app = await build(t);
  const otro = await crearProductoDePrueba(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
    payload: { ...datosAleatorios(), nombre: otro.nombre },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT /productos/:id_producto sin token devuelve 401", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 401);
});

test("PUT /productos/:id_producto con un cliente devuelve 403", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + tokenCliente },
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 403);
});
