import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  ID_INEXISTENTE,
  inputPedido,
  prepararDatos,
} from "../pedidos-helper.ts";

test("POST /pedidos con cliente inexistente devuelve 400", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const cuerpo = inputPedido(datos);
  cuerpo.id_cliente = ID_INEXISTENTE;

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /pedidos con produccion inexistente devuelve 400", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const cuerpo = inputPedido(datos);
  cuerpo.id_produccion = ID_INEXISTENTE;

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /pedidos con un producto repetido devuelve 400", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const cuerpo = inputPedido(datos);
  cuerpo.productos = [
    { id_producto: datos.id_producto1, cantidad: 1 },
    { id_producto: datos.id_producto1, cantidad: 2 },
  ];

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /pedidos con una fecha invalida devuelve 500", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const cuerpo = inputPedido(datos);
  cuerpo.fecha_entrega = "no-es-una-fecha";

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: cuerpo,
  });

  assert.strictEqual(res.statusCode, 500);
});
