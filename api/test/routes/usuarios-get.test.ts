import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearUsuarioDePrueba, ID_INEXISTENTE } from "../usuarios-helper.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("GET /usuarios devuelve 200 y un array", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/usuarios" });
  const usuarios = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(Array.isArray(usuarios), true);
});

test("GET /usuarios incluye al usuario recien creado", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ url: "/usuarios" });
  const usuarios: Usuario[] = JSON.parse(res.payload);
  const encontrado = usuarios.find((u) => u.id_usuario === creado.id_usuario);

  assert.deepStrictEqual(encontrado, creado);
});

test("GET /usuarios devuelve los campos del schema", async (t) => {
  const app = await build(t);
  await crearUsuarioDePrueba(t);

  const res = await app.inject({ url: "/usuarios" });
  const usuarios: Usuario[] = JSON.parse(res.payload);

  assert.deepStrictEqual(Object.keys(usuarios[0]).sort(), [
    "activo",
    "email",
    "fecha_desactivado",
    "id_usuario",
    "nombre",
    "rol",
    "username",
  ]);
});

test("GET /usuarios viene ordenado por id_usuario", async (t) => {
  const app = await build(t);
  await crearUsuarioDePrueba(t);
  await crearUsuarioDePrueba(t);

  const res = await app.inject({ url: "/usuarios" });
  const usuarios: Usuario[] = JSON.parse(res.payload);

  for (let i = 1; i < usuarios.length; i++) {
    assert.strictEqual(
      usuarios[i].id_usuario > usuarios[i - 1].id_usuario,
      true,
    );
  }
});

test("GET /usuarios/:id devuelve el usuario", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ url: "/usuarios/" + creado.id_usuario });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), creado);
});

test("GET /usuarios/:id de un usuario nuevo esta activo", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(usuario.activo, true);
  assert.strictEqual(usuario.fecha_desactivado, null);
});

test("GET /usuarios/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/usuarios/" + ID_INEXISTENTE });

  assert.strictEqual(res.statusCode, 404);
});

test("GET /usuarios/:id con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/usuarios/abc" });

  assert.strictEqual(res.statusCode, 400);
});
