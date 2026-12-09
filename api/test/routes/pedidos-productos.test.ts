import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { pedidosRepository } from "../../src/repositories/pedidos-repository.ts";
import {
  crearPedidoDePrueba,
  ID_INEXISTENTE,
  ponerEstado,
  prepararDatos,
} from "../pedidos-helper.ts";

async function patchPronto(
  app: any,
  id_pedido: number,
  id_producto: number,
  pronto: boolean,
) {
  return await app.inject({
    method: "PATCH",
    url: "/pedidos/" + id_pedido + "/productos/" + id_producto,
    payload: { pronto: pronto },
  });
}

test("PATCH /pedidos/:id/productos/:id marca un producto como pronto", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await ponerEstado(pedido.id_pedido, "ELABORACION");

  const res = await patchPronto(app, pedido.id_pedido, datos.id_producto1, true);
  const modificado = JSON.parse(res.payload);
  const producto1 = modificado.productos.find(
    (p: any) => p.id_producto === datos.id_producto1,
  );
  const producto2 = modificado.productos.find(
    (p: any) => p.id_producto === datos.id_producto2,
  );

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(producto1.pronto, true);
  assert.strictEqual(producto2.pronto, false);
  // Falta un producto, el pedido sigue en ELABORACION
  assert.strictEqual(modificado.estado, "ELABORACION");
});

test("PATCH /pedidos/:id/productos/:id con todos prontos pasa el pedido a LISTO", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await ponerEstado(pedido.id_pedido, "ELABORACION");

  await patchPronto(app, pedido.id_pedido, datos.id_producto1, true);
  const res = await patchPronto(app, pedido.id_pedido, datos.id_producto2, true);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(JSON.parse(res.payload).estado, "LISTO");
});

test("PATCH /pedidos/:id/productos/:id desmarcar un producto vuelve el pedido a ELABORACION", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await ponerEstado(pedido.id_pedido, "ELABORACION");
  await patchPronto(app, pedido.id_pedido, datos.id_producto1, true);
  await patchPronto(app, pedido.id_pedido, datos.id_producto2, true);

  const res = await patchPronto(app, pedido.id_pedido, datos.id_producto1, false);
  const enBase = await pedidosRepository.getById(pedido.id_pedido);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(JSON.parse(res.payload).estado, "ELABORACION");
  assert.strictEqual(enBase?.estado, "ELABORACION");
});

test("PATCH /pedidos/:id/productos/:id no marca productos de un pedido INGRESADO (409)", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  const res = await patchPronto(app, pedido.id_pedido, datos.id_producto1, true);

  assert.strictEqual(res.statusCode, 409);
});

test("PATCH /pedidos/:id/productos/:id con un producto que no es del pedido devuelve 404", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await ponerEstado(pedido.id_pedido, "ELABORACION");

  const res = await patchPronto(app, pedido.id_pedido, ID_INEXISTENTE, true);

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /pedidos/:id/productos/:id con pedido inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await patchPronto(app, ID_INEXISTENTE, 1, true);

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /pedidos/:id/productos/:id sin el campo pronto devuelve 400", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await ponerEstado(pedido.id_pedido, "ELABORACION");

  const res = await app.inject({
    method: "PATCH",
    url: "/pedidos/" + pedido.id_pedido + "/productos/" + datos.id_producto1,
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});
