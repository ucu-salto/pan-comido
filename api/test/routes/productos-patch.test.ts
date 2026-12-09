import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearProductoDePrueba, ID_INEXISTENTE } from "../productos-helper.ts";
import { productosRepository } from "../../src/repositories/productos-repository.ts";
import type { Producto } from "../../src/models/producto-model.ts";

test("PATCH /productos/:id_producto con activo false desactiva el producto", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + creado.id_producto,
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
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /productos/:id_producto inexistente con activo true devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PATCH",
    url: "/productos/" + ID_INEXISTENTE,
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
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});
