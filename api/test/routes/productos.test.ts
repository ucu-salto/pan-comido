import { after, before, test } from "node:test";
import { build } from "../helper.js";
import assert from "node:assert";
import type {
  Producto,
  ProductoInput,
} from "../../src/models/producto-model.ts";
import { randomBytes } from "node:crypto";
import { productosRepository } from "../../src/repositories/productos-repository.ts";

// Login con el admin del seed para obtener el token (las rutas de productos están protegidas)
let token: string;

before(async () => {
  console.log("BEFORE productos tests");
  const app = await build({ after: after });
  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "admin", password: "5678" },
  });
  token = JSON.parse(res.payload).token;
});

after(async () => {
  console.log("AFTER productos tests");
});

// Datos de un producto de prueba con nombre aleatorio.
function datosProducto(): ProductoInput {
  const aleatorio: string = randomBytes(10).toString("hex");
  return {
    nombre: aleatorio,
    descripcion: "producto de prueba",
    peso_masa_pronta: 1750,
    peso_unitario: 100,
    precio_unitario: 10,
    cantidad_por_lata: 20,
  };
}

test("GET /productos devuelve el producto creado en el listado", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());
  t.after(() => productosRepository.delete(productoCreado.id_producto));

  //ACT
  const res = await app.inject({
    url: "/productos",
    headers: { authorization: "Bearer " + token },
  });
  const productos: Producto[] = JSON.parse(res.payload);
  const productoEnListado = productos.find(
    (p) => p.id_producto === productoCreado.id_producto,
  );

  //ASSERT
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(productoEnListado?.nombre, productoCreado.nombre);
});

test("GET /productos/:id_producto devuelve el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());
  t.after(() => productosRepository.delete(productoCreado.id_producto));

  //ACT
  const res = await app.inject({
    url: `/productos/${productoCreado.id_producto}`,
    headers: { authorization: "Bearer " + token },
  });
  const producto: Producto = JSON.parse(res.payload);

  //ASSERT
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.id_producto, productoCreado.id_producto);
  assert.strictEqual(producto.nombre, productoCreado.nombre);
});

test("GET /productos/:id_producto devuelve 404 si no existe", async (t) => {
  //ARRANGE
  const app = await build(t);

  //ACT
  const res = await app.inject({
    url: "/productos/999999",
    headers: { authorization: "Bearer " + token },
  });

  //ASSERT
  assert.strictEqual(res.statusCode, 404);
});

test("POST /productos crea el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const datos = datosProducto();

  //ACT
  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
    payload: datos,
  });
  const producto: Producto = JSON.parse(res.payload);
  t.after(() => productosRepository.delete(producto.id_producto));

  //ASSERT
  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(producto.nombre, datos.nombre);
  assert.strictEqual(producto.precio_unitario, datos.precio_unitario);
  assert.strictEqual(producto.activo, true);
});

test("POST /productos devuelve 400 si faltan datos", async (t) => {
  //ARRANGE
  const app = await build(t);

  //ACT
  const res = await app.inject({
    method: "POST",
    url: "/productos",
    headers: { authorization: "Bearer " + token },
    payload: { nombre: "incompleto" },
  });

  //ASSERT
  assert.strictEqual(res.statusCode, 400);
});

test("PUT /productos/:id_producto modifica el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());
  t.after(() => productosRepository.delete(productoCreado.id_producto));
  const nuevosDatos = datosProducto();
  nuevosDatos.precio_unitario = 25;

  //ACT
  const res = await app.inject({
    method: "PUT",
    url: `/productos/${productoCreado.id_producto}`,
    headers: { authorization: "Bearer " + token },
    payload: nuevosDatos,
  });
  const producto: Producto = JSON.parse(res.payload);

  //ASSERT
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.nombre, nuevosDatos.nombre);
  assert.strictEqual(producto.precio_unitario, 25);
});

test("PUT /productos/:id_producto devuelve 404 si no existe", async (t) => {
  //ARRANGE
  const app = await build(t);

  //ACT
  const res = await app.inject({
    method: "PUT",
    url: "/productos/999999",
    headers: { authorization: "Bearer " + token },
    payload: datosProducto(),
  });

  //ASSERT
  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /productos/:id_producto desactiva el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());
  t.after(() => productosRepository.delete(productoCreado.id_producto));

  //ACT
  const res = await app.inject({
    method: "PATCH",
    url: `/productos/${productoCreado.id_producto}`,
    headers: { authorization: "Bearer " + token },
    payload: { activo: false },
  });
  const producto: Producto = JSON.parse(res.payload);

  //ASSERT
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.activo, false);
  assert.notStrictEqual(producto.fecha_desactivado, null);
});

test("PATCH /productos/:id_producto activa el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());
  t.after(() => productosRepository.delete(productoCreado.id_producto));
  await productosRepository.deactivate(productoCreado.id_producto);

  //ACT
  const res = await app.inject({
    method: "PATCH",
    url: `/productos/${productoCreado.id_producto}`,
    headers: { authorization: "Bearer " + token },
    payload: { activo: true },
  });
  const producto: Producto = JSON.parse(res.payload);

  //ASSERT
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto.activo, true);
  assert.strictEqual(producto.fecha_desactivado, null);
});

test("PATCH /productos/:id_producto devuelve 404 si no existe", async (t) => {
  //ARRANGE
  const app = await build(t);

  //ACT
  const res = await app.inject({
    method: "PATCH",
    url: "/productos/999999",
    headers: { authorization: "Bearer " + token },
    payload: { activo: false },
  });

  //ASSERT
  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id_producto elimina el producto", async (t) => {
  //ARRANGE
  const app = await build(t);
  const productoCreado = await productosRepository.create(datosProducto());

  //ACT
  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${productoCreado.id_producto}`,
    headers: { authorization: "Bearer " + token },
  });
  const productoBorrado = await productosRepository.getById(
    productoCreado.id_producto,
  );

  //ASSERT
  assert.strictEqual(res.statusCode, 204);
  assert.strictEqual(productoBorrado, null);
});

test("DELETE /productos/:id_producto devuelve 404 si no existe", async (t) => {
  //ARRANGE
  const app = await build(t);

  //ACT
  const res = await app.inject({
    method: "DELETE",
    url: "/productos/999999",
    headers: { authorization: "Bearer " + token },
  });

  //ASSERT
  assert.strictEqual(res.statusCode, 404);
});
