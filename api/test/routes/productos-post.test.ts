import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { borrarAlFinal, datosAleatorios } from "../productos-helper.ts";
import type { Producto } from "../../src/models/producto-model.ts";

test("POST /productos devuelve 201 y el producto creado", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: datos,
  });
  const producto: Producto = JSON.parse(res.payload);
  borrarAlFinal(t, producto.id_producto);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(producto.nombre, datos.nombre);
  assert.strictEqual(producto.descripcion, datos.descripcion);
  assert.strictEqual(producto.precio_unitario, datos.precio_unitario);
  assert.strictEqual(producto.cantidad_por_lata, datos.cantidad_por_lata);
});

test("POST /productos crea el producto activo", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: datosAleatorios(),
  });
  const producto: Producto = JSON.parse(res.payload);
  borrarAlFinal(t, producto.id_producto);

  assert.strictEqual(producto.activo, true);
  assert.strictEqual(producto.fecha_desactivado, null);
});

test("POST /productos sin descripcion la guarda en null", async (t) => {
  const app = await build(t);
  const { descripcion, ...datos } = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: datos,
  });
  const producto: Producto = JSON.parse(res.payload);
  borrarAlFinal(t, producto.id_producto);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(producto.descripcion, null);
});

test("POST /productos hace que el producto se pueda obtener por id", async (t) => {
  const app = await build(t);

  const resPost = await app.inject({
    method: "POST",
    url: "/productos",
    payload: datosAleatorios(),
  });
  const creado: Producto = JSON.parse(resPost.payload);
  borrarAlFinal(t, creado.id_producto);
  const resGet = await app.inject({ url: "/productos/" + creado.id_producto });

  assert.strictEqual(resGet.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(resGet.payload), creado);
});

test("POST /productos con datos incompletos devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: { nombre: "incompleto" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /productos con precio de texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: { ...datosAleatorios(), precio_unitario: "caro" },
  });

  assert.strictEqual(res.statusCode, 400);
});
