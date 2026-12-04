import assert from "node:assert/strict";
import sensible from "@fastify/sensible";
import Fastify from "fastify";
import { test } from "node:test";
import type { TestContext } from "../helper.js";
import type { Pago, PagoInput } from "../../src/models/pagos-model.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";
import pagosRoutes from "../../src/routes/pagos/pagos-routes.ts";
import { pagosRepository } from "../../src/repositories/pagos-repository.ts";

async function buildPagosApp(
  t: TestContext,
  usuario?: Pick<Usuario, "id_usuario" | "rol">,
) {
  const app = Fastify();
  app.register(sensible);
  if (usuario) {
    app.addHook("onRequest", async (request) => {
      request.user = usuario;
    });
  }
  app.register(pagosRoutes, { prefix: "/pagos" });
  await app.ready();
  t.after(() => app.close());
  return app;
}

const pagoEjemplo: Pago = {
  id_pedido: 23,
  numero_pago: 1,
  importe: 50,
  fecha: "2026-12-04T12:00:00.000Z",
  metodo_pago: "DEBITO",
  id_usuario: 7,
};

test("get/pagos/:id_pedido no requiere autenticación", async (t) => {
  const originalGetById = pagosRepository.getById;
  pagosRepository.getById = async () => pagoEjemplo;
  t.after(() => {
    pagosRepository.getById = originalGetById;
  });

  const app = await buildPagosApp(t);
  const res = await app.inject({ url: `/pagos/${pagoEjemplo.id_pedido}` });

  assert.equal(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), [pagoEjemplo]);
});

test("get/pagos/:id_pedido devuelve 404 si no hay pagos", async (t) => {
  const originalGetById = pagosRepository.getById;
  pagosRepository.getById = async () => null;
  t.after(() => {
    pagosRepository.getById = originalGetById;
  });

  const app = await buildPagosApp(t, {
    id_usuario: pagoEjemplo.id_usuario ?? 7,
    rol: "ADMIN",
  });
  const res = await app.inject({ url: `/pagos/${pagoEjemplo.id_pedido}` });

  assert.equal(res.statusCode, 404);
});

test("post/pagos/:id_pedido", async (t) => {
  const pagosPrevios: Pago[] = [pagoEjemplo];
  const datosPago: PagoInput = {
    importe: 25,
    metodo_pago: "CREDITO",
  };
  const originalGetAll = pagosRepository.getAll;
  const originalCreate = pagosRepository.create;
  let datosRecibidos: PagoInput | undefined;
  let contextoRecibido:
    | Pick<Pago, "id_pedido" | "numero_pago" | "fecha" | "id_usuario">
    | undefined;

  pagosRepository.getAll = async () => pagosPrevios;
  pagosRepository.create = async (datos, contexto) => {
    datosRecibidos = datos;
    contextoRecibido = contexto;
    return { ...datos, ...contexto };
  };
  t.after(() => {
    pagosRepository.getAll = originalGetAll;
    pagosRepository.create = originalCreate;
  });

  const app = await buildPagosApp(t, {
    id_usuario: pagoEjemplo.id_usuario ?? 7,
    rol: "ADMIN",
  });
  const res = await app.inject({
    method: "POST",
    url: `/pagos/${pagoEjemplo.id_pedido}`,
    payload: datosPago,
  });
  const pagoCreado: Pago = JSON.parse(res.payload);

  assert.equal(res.statusCode, 201);
  assert.deepStrictEqual(datosRecibidos, datosPago);
  assert.equal(contextoRecibido?.id_pedido, pagoEjemplo.id_pedido);
  assert.equal(contextoRecibido?.numero_pago, 2);
  assert.equal(contextoRecibido?.id_usuario, pagoEjemplo.id_usuario);
  assert.ok(contextoRecibido?.fecha);
  assert.deepStrictEqual(pagoCreado, { ...datosPago, ...contextoRecibido });
});

test("post/pagos/:id_pedido no requiere autenticación", async (t) => {
  const originalGetAll = pagosRepository.getAll;
  const originalCreate = pagosRepository.create;
  pagosRepository.getAll = async () => [];
  pagosRepository.create = async (datos, contexto) => ({
    ...datos,
    ...contexto,
  });
  t.after(() => {
    pagosRepository.getAll = originalGetAll;
    pagosRepository.create = originalCreate;
  });

  const app = await buildPagosApp(t);
  const res = await app.inject({
    method: "POST",
    url: `/pagos/${pagoEjemplo.id_pedido}`,
    payload: { importe: 25, metodo_pago: "EFECTIVO" },
  });

  assert.equal(res.statusCode, 201);
  assert.equal(JSON.parse(res.payload).id_usuario, null);
});