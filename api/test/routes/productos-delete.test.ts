import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { datosAleatorios, ID_INEXISTENTE } from "../productos-helper.ts";
import { productosRepository } from "../../src/repositories/productos-repository.ts";

test("DELETE /productos/:id_producto devuelve 204", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
  });

  assert.strictEqual(res.statusCode, 204);
});

test("DELETE /productos/:id_producto elimina el producto de la base", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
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
  });
  const res = await app.inject({ url: "/productos/" + producto.id_producto });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id_producto dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const producto = await productosRepository.create(datosAleatorios());

  const primera = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
  });
  const segunda = await app.inject({
    method: "DELETE",
    url: "/productos/" + producto.id_producto,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /productos/:id_producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/" + ID_INEXISTENTE,
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id_producto con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});
