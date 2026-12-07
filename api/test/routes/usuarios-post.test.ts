import { test } from "node:test";
import assert from "node:assert";
import { randomBytes } from "node:crypto";
import { build } from "../helper.js";
import {
  borrarAlFinal,
  crearUsuarioDePrueba,
  datosAleatorios,
} from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("POST /usuarios crea un usuario y devuelve 201", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: datos,
  });
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(typeof creado.id_usuario, "number");
  assert.strictEqual(creado.username, datos.username);
  assert.strictEqual(creado.nombre, datos.nombre);
  assert.strictEqual(creado.email, datos.email);
  assert.strictEqual(creado.rol, datos.rol);
  assert.strictEqual(creado.activo, true);
  assert.strictEqual(creado.fecha_desactivado, null);
});

test("POST /usuarios guarda el usuario en la base", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: datosAleatorios(),
  });
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);
  const enBase = await usuariosRepository.getById(creado.id_usuario);

  assert.deepStrictEqual(enBase, creado);
});

const roles = ["ADMIN", "PANADERO", "RECEPCION", "CLIENTE"];
for (const rol of roles) {
  test("POST /usuarios acepta el rol " + rol, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "POST",
      url: "/usuarios",
      payload: { ...datosAleatorios(), rol: rol },
    });
    const creado: Usuario = JSON.parse(res.payload);
    borrarAlFinal(t, creado.id_usuario);

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(creado.rol, rol);
  });
}

test("POST /usuarios con rol JEFE devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), rol: "JEFE" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con rol en minuscula devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), rol: "admin" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con username repetido devuelve 409", async (t) => {
  const app = await build(t);
  const existente = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: existente.username },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("POST /usuarios con email repetido devuelve 409", async (t) => {
  const app = await build(t);
  const existente = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), email: existente.email },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("POST /usuarios acepta un username de 20 caracteres", async (t) => {
  const app = await build(t);
  const username20 = randomBytes(10).toString("hex");

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: username20 },
  });
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);

  assert.strictEqual(username20.length, 20);
  assert.strictEqual(res.statusCode, 201);
});

test("POST /usuarios con username de 21 caracteres devuelve 400", async (t) => {
  const app = await build(t);
  const username21 = randomBytes(11).toString("hex").slice(0, 21);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: username21 },
  });

  assert.strictEqual(username21.length, 21);
  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con email de 255 caracteres devuelve 400", async (t) => {
  const app = await build(t);
  const email255 = "a".repeat(246) + "@test.com";

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), email: email255 },
  });

  assert.strictEqual(email255.length, 255);
  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con username vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con nombre vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), nombre: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

const camposObligatorios = ["username", "nombre", "email", "rol"];
for (const campo of camposObligatorios) {
  test("POST /usuarios sin " + campo + " devuelve 400", async (t) => {
    const app = await build(t);
    const datos: any = datosAleatorios();
    delete datos[campo];

    const res = await app.inject({
      method: "POST",
      url: "/usuarios",
      payload: datos,
    });

    assert.strictEqual(res.statusCode, 400);
  });
}

test("POST /usuarios con body vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/usuarios",
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});
