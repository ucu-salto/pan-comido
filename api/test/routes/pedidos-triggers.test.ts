import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { myPool } from "../../src/db/database.ts";
import { pedidosRepository } from "../../src/repositories/pedidos-repository.ts";
import { produccionesRepository } from "../../src/repositories/producciones-repository.ts";
import {
  crearPedidoDePrueba,
  inputPedido,
  prepararDatos,
} from "../pedidos-helper.ts";

test("POST /pedidos asigna la produccion segun la fecha de entrega y queda INGRESADO", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const cuerpo = inputPedido(datos);
  delete cuerpo.id_produccion;

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });
  const creado = JSON.parse(res.payload);
  datos.pedidos.push(creado.id_pedido);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(creado.id_produccion, datos.id_produccion);
  assert.strictEqual(creado.estado, "INGRESADO");
});

test("Con dos producciones abiertas el mismo dia usa la de menor id", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  const segunda = await produccionesRepository.create({
    fecha: datos.fecha_produccion,
  });
  // limpiar borra pedidos y la primera produccion, esta la borramos antes
  t.after(async () => {
    await datos.limpiar();
    await produccionesRepository.delete(segunda.id_produccion);
  });
  const cuerpo = inputPedido(datos);
  delete cuerpo.id_produccion;

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });
  const creado = JSON.parse(res.payload);
  datos.pedidos.push(creado.id_pedido);

  assert.strictEqual(creado.id_produccion, datos.id_produccion);
  assert.ok(datos.id_produccion < segunda.id_produccion);
});

test("Al iniciar la produccion sus pedidos pasan a ELABORACION", async (t) => {
  await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  await myPool.query(
    "UPDATE produccion SET fecha_inicio = now() WHERE id_produccion = $1",
    [datos.id_produccion],
  );
  const enBase = await pedidosRepository.getById(pedido.id_pedido);

  assert.strictEqual(pedido.estado, "INGRESADO");
  assert.strictEqual(enBase?.estado, "ELABORACION");
});

test("Con todos los productos prontos el pedido pasa a LISTO y se cierra la produccion", async (t) => {
  await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  await myPool.query(
    "UPDATE produccion SET fecha_inicio = now() WHERE id_produccion = $1",
    [datos.id_produccion],
  );

  // Un solo producto pronto: todavia falta el otro
  await myPool.query(
    "UPDATE pedido_productos SET pronto = true WHERE id_pedido = $1 AND id_producto = $2",
    [pedido.id_pedido, datos.id_producto1],
  );
  const aMedias = await pedidosRepository.getById(pedido.id_pedido);
  const produccionAbierta = await myPool.query(
    "SELECT fecha_fin FROM produccion WHERE id_produccion = $1",
    [datos.id_produccion],
  );

  // Ahora los dos
  await myPool.query(
    "UPDATE pedido_productos SET pronto = true WHERE id_pedido = $1",
    [pedido.id_pedido],
  );
  const listo = await pedidosRepository.getById(pedido.id_pedido);
  const produccionCerrada = await myPool.query(
    "SELECT fecha_fin FROM produccion WHERE id_produccion = $1",
    [datos.id_produccion],
  );

  assert.strictEqual(aMedias?.estado, "ELABORACION");
  assert.strictEqual(produccionAbierta.rows[0].fecha_fin, null);
  assert.strictEqual(listo?.estado, "LISTO");
  assert.notStrictEqual(produccionCerrada.rows[0].fecha_fin, null);
});

test("Un pedido INGRESADO no pasa a LISTO aunque sus productos esten prontos", async (t) => {
  await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);

  await myPool.query(
    "UPDATE pedido_productos SET pronto = true WHERE id_pedido = $1",
    [pedido.id_pedido],
  );
  const enBase = await pedidosRepository.getById(pedido.id_pedido);

  assert.strictEqual(enBase?.estado, "INGRESADO");
});
