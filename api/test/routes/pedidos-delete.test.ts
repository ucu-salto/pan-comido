import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { pagosRepository } from "../../src/repositories/pagos-repository.ts";
import { pedidosRepository } from "../../src/repositories/pedidos-repository.ts";
import {
  crearPedidoDePrueba,
  ID_INEXISTENTE,
  ponerEstado,
  prepararDatos,
} from "../pedidos-helper.ts";

test("DELETE /pedidos/:id devuelve 204 y elimina el pedido", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const creado = await crearPedidoDePrueba(datos);

  const res = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + creado.id_pedido,
  });
  const enBase = await pedidosRepository.getById(creado.id_pedido);

  assert.strictEqual(res.statusCode, 204);
  assert.strictEqual(enBase, null);
});

test("DELETE /pedidos/:id dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const creado = await crearPedidoDePrueba(datos);

  const primera = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + creado.id_pedido,
  });
  const segunda = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + creado.id_pedido,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /pedidos/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + ID_INEXISTENTE,
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /pedidos/:id con pagos devuelve 409 y no lo elimina", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const creado = await crearPedidoDePrueba(datos);
  await pagosRepository.create(
    { importe: 10, metodo_pago: "EFECTIVO", id_usuario: datos.id_cliente },
    {
      id_pedido: creado.id_pedido,
      numero_pago: 1,
      fecha: new Date().toISOString(),
      id_usuario: datos.id_cliente,
    },
  );

  const res = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + creado.id_pedido,
  });
  const enBase = await pedidosRepository.getById(creado.id_pedido);

  assert.strictEqual(res.statusCode, 409);
  assert.deepStrictEqual(enBase, creado);
});

test("DELETE /pedidos/:id de un pedido que no esta INGRESADO devuelve 409 y no lo elimina", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const creado = await crearPedidoDePrueba(datos);
  await ponerEstado(creado.id_pedido, "ELABORACION");

  const res = await app.inject({
    method: "DELETE",
    url: "/pedidos/" + creado.id_pedido,
  });
  const enBase = await pedidosRepository.getById(creado.id_pedido);

  assert.strictEqual(res.statusCode, 409);
  assert.strictEqual(enBase?.estado, "ELABORACION");
});

test("DELETE /pedidos/:id con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/pedidos/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});
