import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import { crearUsuarioDePrueba, ID_INEXISTENTE } from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("PATCH /usuarios/:id desactiva al usuario", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: false },
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(enBase?.activo, false);
  assert.notStrictEqual(enBase?.fecha_desactivado, null);
});

test("PATCH /usuarios/:id reactiva al usuario", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);
  await usuariosRepository.deactivate(usuario.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: true },
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(enBase?.activo, true);
  assert.strictEqual(enBase?.fecha_desactivado, null);
});

test("PATCH /usuarios/:id desactivar dos veces sigue dando 200", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const primera = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: false },
  });
  const segunda = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: false },
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(primera.statusCode, 200);
  assert.strictEqual(segunda.statusCode, 200);
  assert.strictEqual(enBase?.activo, false);
});

test("PATCH /usuarios/:id reactivar a un usuario activo sigue dando 200", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: true },
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(enBase?.activo, true);
});

test("PATCH /usuarios/:id no elimina al usuario, sigue en el listado", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t, "RECEPCION");

  await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: false },
  });
  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios" });
  const usuarios: Usuario[] = JSON.parse(res.payload);
  const encontrado = usuarios.find((u) => u.id_usuario === usuario.id_usuario);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(encontrado?.activo, false);
});

test("GET /usuarios/:id de un usuario desactivado devuelve activo false", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);
  await usuariosRepository.deactivate(usuario.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + usuario.id_usuario });
  const consultado: Usuario = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(consultado.activo, false);
  assert.strictEqual(typeof consultado.fecha_desactivado, "string");
});

test("PATCH /usuarios/:id no cambia los demas datos", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: false },
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(enBase?.username, usuario.username);
  assert.strictEqual(enBase?.nombre, usuario.nombre);
  assert.strictEqual(enBase?.email, usuario.email);
  assert.strictEqual(enBase?.rol, usuario.rol);
});

test("PATCH /usuarios/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + ID_INEXISTENTE,
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PATCH /usuarios/:id sin el campo activo devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PATCH /usuarios/:id con activo invalido devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/" + usuario.id_usuario,
    payload: { activo: "talvez" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PATCH /usuarios/:id con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PATCH",
    url: "/usuarios/abc",
    payload: { activo: false },
  });

  assert.strictEqual(res.statusCode, 400);
});
