import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { pedidosRepository } from "../../src/repositories/pedidos-repository.ts";
import { myPool } from "../../src/db/database.ts";
import type { PedidoCliente } from "../../src/models/pedido-model.ts";
import {
  crearPedidoDePrueba,
  ID_INEXISTENTE,
  prepararDatos,
} from "../pedidos-helper.ts";

function auth(app: any, id_usuario: number, rol = "CLIENTE") {
  const token = app.jwt.sign({ id_usuario, username: "test", rol });
  return { authorization: "Bearer " + token };
}

test("GET /clientes/:id/pedidos sin token da 401", async (t) => {
  const app = await build(t);
  const res = await app.inject({ method: "GET", url: "/clientes/1/pedidos" });
  assert.strictEqual(res.statusCode, 401);
});

test("GET /clientes/:id/pedidos lista solo los de los ultimos 30 dias del cliente", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const reciente = await crearPedidoDePrueba(datos);
  const viejo = await crearPedidoDePrueba(datos);
  await myPool.query(
    "UPDATE pedidos SET fecha_creacion = CURRENT_TIMESTAMP - INTERVAL '31 days' WHERE id_pedido = $1",
    [viejo.id_pedido],
  );

  const res = await app.inject({
    method: "GET",
    url: "/clientes/" + datos.id_cliente + "/pedidos",
    headers: auth(app, datos.id_cliente),
  });
  const lista: PedidoCliente[] = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(
    lista.map((p) => p.id_pedido),
    [reciente.id_pedido],
  );
  assert.strictEqual(lista[0].importe, 70);
  assert.strictEqual(lista[0].estado, "INGRESADO");
  assert.strictEqual(lista[0].modificable, true);
});

test("PUT /clientes/:id/pedidos/:id_pedido edita un pedido INGRESADO", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  const res = await app.inject({
    method: "PUT",
    url: "/clientes/" + datos.id_cliente + "/pedidos/" + pedido.id_pedido,
    headers: auth(app, datos.id_cliente),
    payload: {
      fecha_entrega: datos.fecha_produccion + "T11:00:00",
      productos: [{ id_producto: datos.id_producto1, cantidad: 5 }],
    },
  });

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(JSON.parse(res.payload).importe, 50);
});

test("PUT /clientes/:id/pedidos/:id_pedido con fecha sin produccion abierta da 400", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  const res = await app.inject({
    method: "PUT",
    url: "/clientes/" + datos.id_cliente + "/pedidos/" + pedido.id_pedido,
    headers: auth(app, datos.id_cliente),
    payload: {
      fecha_entrega: "2000-01-01T10:00:00",
      productos: [{ id_producto: datos.id_producto1, cantidad: 1 }],
    },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /clientes/:id/pedidos/:id_pedido/cancelar cancela un pedido INGRESADO", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  const res = await app.inject({
    method: "POST",
    url: "/clientes/" + datos.id_cliente + "/pedidos/" + pedido.id_pedido + "/cancelar",
    headers: auth(app, datos.id_cliente),
  });

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(JSON.parse(res.payload).estado, "CANCELADO");
});

test("editar o cancelar un pedido que ya no esta INGRESADO da 409", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await myPool.query(
    "UPDATE pedidos SET estado = 'ELABORACION' WHERE id_pedido = $1",
    [pedido.id_pedido],
  );
  const headers = auth(app, datos.id_cliente);

  const put = await app.inject({
    method: "PUT",
    url: "/clientes/" + datos.id_cliente + "/pedidos/" + pedido.id_pedido,
    headers,
    payload: {
      fecha_entrega: datos.fecha_produccion + "T11:00:00",
      productos: [{ id_producto: datos.id_producto1, cantidad: 1 }],
    },
  });
  const cancelar = await app.inject({
    method: "POST",
    url: "/clientes/" + datos.id_cliente + "/pedidos/" + pedido.id_pedido + "/cancelar",
    headers,
  });

  assert.strictEqual(put.statusCode, 409);
  assert.strictEqual(cancelar.statusCode, 409);
});

test("un cliente no puede tocar pedidos de otro (403) ni entrar si no es CLIENTE (403)", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  const url = "/clientes/" + datos.id_cliente + "/pedidos";

  const otroCliente = await app.inject({
    method: "POST",
    url: url + "/" + pedido.id_pedido + "/cancelar",
    headers: auth(app, ID_INEXISTENTE),
  });
  const admin = await app.inject({
    method: "GET",
    url,
    headers: auth(app, datos.id_cliente, "ADMIN"),
  });
  const enBase = await pedidosRepository.getById(pedido.id_pedido);

  assert.strictEqual(otroCliente.statusCode, 403);
  assert.strictEqual(admin.statusCode, 403);
  assert.strictEqual(enBase?.estado, "INGRESADO");
});
