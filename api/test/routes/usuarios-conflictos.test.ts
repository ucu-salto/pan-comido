import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import { crearUsuarioDePrueba, datosAleatorios } from "../usuarios-helper.ts";

test("POST /usuarios con username repetido devuelve 409", async (t) => {
  const app = await build(t);
  const existente = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: existente.username },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("POST /usuarios con email repetido devuelve 409", async (t) => {
  const app = await build(t);
  const existente = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), email: existente.email },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT /usuarios/:id con username de otro usuario devuelve 409", async (t) => {
  const app = await build(t);
  const primero = await crearUsuarioDePrueba(t);
  const segundo = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PUT",
    url: "/usuarios/" + segundo.id_usuario,
    payload: {
      username: primero.username,
      nombre: segundo.nombre,
      email: segundo.email,
      rol: segundo.rol,
    },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT /usuarios/:id con email de otro usuario devuelve 409", async (t) => {
  const app = await build(t);
  const primero = await crearUsuarioDePrueba(t);
  const segundo = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PUT",
    url: "/usuarios/" + segundo.id_usuario,
    payload: {
      username: segundo.username,
      nombre: segundo.nombre,
      email: primero.email,
      rol: segundo.rol,
    },
  });

  assert.strictEqual(res.statusCode, 409);
});
