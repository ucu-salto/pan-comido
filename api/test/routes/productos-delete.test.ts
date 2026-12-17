import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearProductoDePrueba,
  datosAleatorios,
  ID_INEXISTENTE,
} from "../productos-helper.ts";
import { productosRepository } from "../../src/repositories/productos-repository.ts";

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

test("DELETE /productos/:id_producto devuelve 204", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 204);
});

test("DELETE /productos/:id_producto elimina el producto de la base", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });
  const enBase = await productosRepository.getById(producto.id_producto);

  assert.strictEqual(enBase, null);
});

test("DELETE /productos/:id_producto hace que GET por id de 404", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });
  const res = await app.inject({
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id_producto dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  const primera = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });
  const segunda = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /productos/:id_producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + ID_INEXISTENTE,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id_producto con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/abc",
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("DELETE /productos/:id_producto sin token devuelve 401", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + creado.id_producto,
  });

  assert.strictEqual(res.statusCode, 401);
});

test("DELETE /productos/:id_producto con recepción devuelve 403", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "recepcion", password: "5678" },
  });
  const tokenRecepcion = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + tokenRecepcion },
  });

  assert.strictEqual(res.statusCode, 403);
});
