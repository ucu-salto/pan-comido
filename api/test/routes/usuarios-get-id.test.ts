import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import {
  borrarAlFinal,
  crearUsuarioDePrueba,
  datosAleatorios,
  ID_INEXISTENTE,
} from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario, UsuarioInput } from "../../src/models/usuarios-models.ts";

test("GET /usuarios/:id devuelve 200 y el usuario", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(res.payload), creado);
});

test("GET /usuarios/:id devuelve los datos con los que se creo", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();
  const creado = await usuariosRepository.create(datos);
  borrarAlFinal(t, creado.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(usuario.id_usuario, creado.id_usuario);
  assert.strictEqual(usuario.username, datos.username);
  assert.strictEqual(usuario.nombre, datos.nombre);
  assert.strictEqual(usuario.email, datos.email);
  assert.strictEqual(usuario.rol, datos.rol);
});

test("GET /usuarios/:id devuelve solo los campos del schema", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });

  assert.deepStrictEqual(Object.keys(JSON.parse(res.payload)).sort(), [
    "activo",
    "email",
    "fecha_desactivado",
    "id_usuario",
    "nombre",
    "rol",
    "username",
  ]);
});

test("GET /usuarios/:id no expone la contrasena", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });

  assert.doesNotMatch(res.payload, /password|hash/i);
});

for (const rol of ["ADMIN", "PANADERO", "RECEPCION", "CLIENTE"] as const) {
  test("GET /usuarios/:id devuelve el rol " + rol, async (t) => {
    const app = await build(t);
    const input: UsuarioInput = { ...datosAleatorios(), rol };
    const creado = await usuariosRepository.create(input);
    borrarAlFinal(t, creado.id_usuario);

    const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(JSON.parse(res.payload).rol, rol);
  });
}

test("GET /usuarios/:id de un usuario nuevo esta activo", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(usuario.activo, true);
  assert.strictEqual(usuario.fecha_desactivado, null);
});

test("GET /usuarios/:id de un usuario desactivado devuelve activo false y la fecha", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);
  await usuariosRepository.deactivate(creado.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(usuario.activo, false);
  assert.notStrictEqual(usuario.fecha_desactivado, null);
});

test("GET /usuarios/:id vuelve a activo true al reactivar al usuario", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);
  await usuariosRepository.deactivate(creado.id_usuario);
  await usuariosRepository.activate(creado.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(usuario.activo, true);
  assert.strictEqual(usuario.fecha_desactivado, null);
});

test("GET /usuarios/:id refleja los cambios hechos con PUT", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t);
  const cambios = { ...datosAleatorios(), rol: "PANADERO" as const };
  await app.inject({ headers: headersAdmin(app),
    method: "PUT",
    url: "/usuarios/" + creado.id_usuario,
    payload: cambios,
  });

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const usuario: Usuario = JSON.parse(res.payload);

  assert.strictEqual(usuario.nombre, cambios.nombre);
  assert.strictEqual(usuario.email, cambios.email);
  assert.strictEqual(usuario.rol, "PANADERO");
});

test("GET /usuarios/:id es el mismo usuario que aparece en GET /usuarios", async (t) => {
  const app = await build(t);
  const creado = await crearUsuarioDePrueba(t, "RECEPCION");

  const porId = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });
  const lista = await app.inject({ headers: headersAdmin(app), url: "/usuarios" });
  const enLista: Usuario | undefined = JSON.parse(lista.payload).find(
    (u: Usuario) => u.id_usuario === creado.id_usuario,
  );

  assert.deepStrictEqual(JSON.parse(porId.payload), enLista);
});

test("GET /usuarios/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + ID_INEXISTENTE });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(JSON.parse(res.payload).message, "Usuario no encontrado");
});

test("GET /usuarios/:id de un usuario eliminado devuelve 404", async (t) => {
  const app = await build(t);
  const creado = await usuariosRepository.create(datosAleatorios());
  await usuariosRepository.delete(creado.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + creado.id_usuario });

  assert.strictEqual(res.statusCode, 404);
});

for (const id of ["0", "-1"]) {
  test("GET /usuarios/" + id + " devuelve 404", async (t) => {
    const app = await build(t);

    const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + id });

    assert.strictEqual(res.statusCode, 404);
  });
}

for (const id of ["abc", "1.5", "1abc"]) {
  test("GET /usuarios/" + id + " devuelve 400", async (t) => {
    const app = await build(t);

    const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + id });

    assert.strictEqual(res.statusCode, 400);
  });
}
