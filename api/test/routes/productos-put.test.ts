import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearProductoDePrueba,
  datosAleatorios,
  ID_INEXISTENTE,
} from "../productos-helper.ts";
import { productosRepository } from "../../src/repositories/productos-repository.ts";
import type { Producto } from "../../src/models/producto-model.ts";

test("PUT /productos/:id_producto devuelve 200 y el producto modificado", async (t) => {
  const app = await build(t);
  const creado = await crearProductoDePrueba(t);
  const nuevosDatos = { ...datosAleatorios(), precio_unitario: 25 };

  const res = await app.inject({
    method: "PUT",
    url: "/productos/" + creado.id_producto,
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
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PUT /productos/:id_producto con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/productos/abc",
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
    payload: { ...datosAleatorios(), nombre: otro.nombre },
  });

  assert.strictEqual(res.statusCode, 409);
});
