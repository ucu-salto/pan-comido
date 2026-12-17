import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  borrarAlFinal,
  crearProductoDePrueba,
  datosAleatorios,
} from "../productos-helper.ts";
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

test("POST /productos devuelve 201 y el producto creado", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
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
    headers: { authorization: "Bearer " + token },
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
    headers: { authorization: "Bearer " + token },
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
    headers: { authorization: "Bearer " + token },
    payload: datosAleatorios(),
  });
  const creado: Producto = JSON.parse(resPost.payload);
  borrarAlFinal(t, creado.id_producto);
  const resGet = await app.inject({
    url: "/productos/" + creado.id_producto,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(resGet.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(resGet.payload), creado);
});

test("POST /productos con datos incompletos devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
    payload: { nombre: "incompleto" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /productos con precio de texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
    payload: { ...datosAleatorios(), precio_unitario: "caro" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /productos sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 401);
});

test("POST /productos con un cliente devuelve 403", async (t) => {
  const app = await build(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + tokenCliente },
    payload: datosAleatorios(),
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /productos con el nombre de otro producto devuelve 409", async (t) => {
  const app = await build(t);
  const existente = await crearProductoDePrueba(t);

  // Mismo nombre, pero en mayúsculas y con espacios
  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
    payload: {
      ...datosAleatorios(),
      nombre: "  " + existente.nombre.toUpperCase() + " ",
    },
  });

  assert.strictEqual(res.statusCode, 409);
});
