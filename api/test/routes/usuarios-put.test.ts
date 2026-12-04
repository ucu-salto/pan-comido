import { test } from "node:test";
import assert from "node:assert";
import { randomBytes } from "node:crypto";
import { build } from "../helper.js";
import { crearUsuarioDePrueba, ID_INEXISTENTE } from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("PUT /usuarios/:id modifica solo el nombre", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { nombre: "Nombre Modificado" },
  });
  const modificado: Usuario = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(modificado.nombre, "Nombre Modificado");
  assert.strictEqual(modificado.username, original.username);
  assert.strictEqual(modificado.email, original.email);
  assert.strictEqual(modificado.rol, original.rol);
  assert.strictEqual(modificado.id_usuario, original.id_usuario);
});

test("PUT /usuarios/:id modifica todos los campos", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);
  const nuevo = randomBytes(10).toString("hex");

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: {
      username: nuevo,
      nombre: "Otro Nombre",
      email: nuevo + "@test.com",
      rol: "PANADERO",
    },
  });
  const modificado: Usuario = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(modificado.username, nuevo);
  assert.strictEqual(modificado.nombre, "Otro Nombre");
  assert.strictEqual(modificado.email, nuevo + "@test.com");
  assert.strictEqual(modificado.rol, "PANADERO");
});

test("PUT /usuarios/:id cambia el rol", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { rol: "RECEPCION" },
  });
  const modificado: Usuario = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(modificado.rol, "RECEPCION");
});

test("PUT /usuarios/:id guarda el cambio en la base", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { nombre: "Guardado en base" },
  });
  const enBase = await usuariosRepository.getById(original.id_usuario);

  assert.strictEqual(enBase?.nombre, "Guardado en base");
});

test("PUT /usuarios/:id con body vacio no cambia nada", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: {},
  });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), original);
});

test("PUT /usuarios/:id no cambia el estado activo", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { nombre: "Sigue activo" },
  });
  const modificado: Usuario = JSON.parse(res.payload);

  assert.strictEqual(modificado.activo, true);
  assert.strictEqual(modificado.fecha_desactivado, null);
});

test("PUT /usuarios/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + ID_INEXISTENTE,
    payload: { nombre: "X" },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PUT /usuarios/:id con username de otro usuario devuelve 409", async (t) => {
  const app = await build(t);
  const primero = await crearUsuarioDePrueba(t);
  const segundo = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + segundo.id_usuario,
    payload: { username: primero.username },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT /usuarios/:id con email de otro usuario devuelve 409", async (t) => {
  const app = await build(t);
  const primero = await crearUsuarioDePrueba(t);
  const segundo = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + segundo.id_usuario,
    payload: { email: primero.email },
  });

  assert.strictEqual(res.statusCode, 409);
});

test("PUT /usuarios/:id con su propio username devuelve 200", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { username: original.username },
  });

  assert.strictEqual(res.statusCode, 200);
});

test("PUT /usuarios/:id con rol invalido devuelve 400", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { rol: "JEFE" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /usuarios/:id con username de 21 caracteres devuelve 400", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);
  const username21 = randomBytes(11).toString("hex").slice(0, 21);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { username: username21 },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /usuarios/:id con nombre vacio devuelve 400", async (t) => {
  const app = await build(t);
  const original = await crearUsuarioDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/" + original.id_usuario,
    payload: { nombre: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /usuarios/:id con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: "/usuarios/abc",
    payload: { nombre: "X" },
  });

  assert.strictEqual(res.statusCode, 400);
});
