import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearProductoDePrueba, ID_INEXISTENTE } from "../productos-helper.ts";
import type { Producto } from "../../src/models/producto-model.ts";

test("GET /productos devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/productos" });
  const productos = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(Array.isArray(productos), true);
});

test("GET /productos incluye al producto recien creado", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({ url: "/productos" });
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

  const res = await app.inject({ url: "/productos" });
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

  const res = await app.inject({ url: "/productos/" + creado.id_producto });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.id_producto, creado.id_producto);
  assert.strictEqual(producto.nombre, creado.nombre);
  assert.strictEqual(producto.precio_unitario, 10);
});

test("GET /productos/:id_producto de un producto nuevo esta activo", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);

  const res = await app.inject({ url: "/productos/" + creado.id_producto });
  const producto: Producto = JSON.parse(res.payload);

  assert.strictEqual(producto.activo, true);
  assert.strictEqual(producto.fecha_desactivado, null);
});

test("GET /productos/:id_producto inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/productos/" + ID_INEXISTENTE });

  assert.strictEqual(res.statusCode, 404);
});

test("GET /productos/:id_producto con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/productos/abc" });

  assert.strictEqual(res.statusCode, 400);
});
