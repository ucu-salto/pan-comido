import { test } from "node:test";
import assert from "node:assert";
import { randomUUID } from "node:crypto";
import { build } from "../helper.js";
import { myPool } from "../../src/db/database.ts";
import { headersAdmin, crearUsuarioConPassword, PASSWORD } from "../auth-helper.ts";
import { crearUsuarioDePrueba, ID_INEXISTENTE } from "../usuarios-helper.ts";

const NUEVA = "5678";

async function restablecer(app: any, id: number | string, password: any) {
  return await app.inject({ headers: headersAdmin(app),
    method: "PUT",
    url: `/usuarios/${id}/password`,
    payload: { password },
  });
}

async function login(app: any, username: string, password: string) {
  return await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username, password },
  });
}

async function crearRefreshToken(id_usuario: number) {
  await myPool.query(
    `INSERT INTO refresh_tokens (jti, id_usuario, token_hash, expires_at)
     VALUES ($1, $2, 'hash', now() + interval '1 day')`,
    [randomUUID(), id_usuario],
  );
}

async function contarSesiones(id_usuario: number): Promise<number> {
  const res = await myPool.query(
    "SELECT count(*)::int AS n FROM refresh_tokens WHERE id_usuario = $1",
    [id_usuario],
  );
  return res.rows[0].n;
}

// PUT /usuarios/:id/password

test("PUT /usuarios/:id/password devuelve 204", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  const res = await restablecer(app, usuario.id_usuario, NUEVA);

  assert.strictEqual(res.statusCode, 204);
});

test("PUT /usuarios/:id/password: despues solo entra con la contraseña nueva", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  await restablecer(app, usuario.id_usuario, NUEVA);

  assert.strictEqual(
    (await login(app, usuario.username, PASSWORD)).statusCode,
    401,
  );
  assert.strictEqual(
    (await login(app, usuario.username, NUEVA)).statusCode,
    200,
  );
});

test("PUT /usuarios/:id/password crea la contraseña si el usuario no tenia", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await restablecer(app, usuario.id_usuario, NUEVA);

  assert.strictEqual(res.statusCode, 204);
  assert.strictEqual(
    (await login(app, usuario.username, NUEVA)).statusCode,
    200,
  );
});

test("PUT /usuarios/:id/password cierra las sesiones del usuario", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  await crearRefreshToken(usuario.id_usuario);

  await restablecer(app, usuario.id_usuario, NUEVA);

  assert.strictEqual(await contarSesiones(usuario.id_usuario), 0);
});

test("PUT /usuarios/:id/password de usuario inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await restablecer(app, ID_INEXISTENTE, NUEVA);

  assert.strictEqual(res.statusCode, 404);
});

test("PUT /usuarios/:id/password con id de texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await restablecer(app, "abc", NUEVA);

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /usuarios/:id/password rechaza contraseñas invalidas con 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  for (const password of ["123", "abcd", "12 34", "", null]) {
    const res = await restablecer(app, usuario.id_usuario, password);
    assert.strictEqual(res.statusCode, 400, `password: ${password}`);
  }
  // la contraseña original sigue funcionando
  assert.strictEqual(
    (await login(app, usuario.username, PASSWORD)).statusCode,
    200,
  );
});

test("PUT /usuarios/:id/password sin body devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "PUT",
    url: `/usuarios/${usuario.id_usuario}/password`,
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

// DELETE /usuarios/:id/sesiones

test("DELETE /usuarios/:id/sesiones devuelve 204 y borra sus sesiones", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);
  await crearRefreshToken(usuario.id_usuario);
  await crearRefreshToken(usuario.id_usuario);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: `/usuarios/${usuario.id_usuario}/sesiones`,
  });

  assert.strictEqual(res.statusCode, 204);
  assert.strictEqual(await contarSesiones(usuario.id_usuario), 0);
});

test("DELETE /usuarios/:id/sesiones no toca las sesiones de otro usuario", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);
  const otro = await crearUsuarioDePrueba(t);
  await crearRefreshToken(usuario.id_usuario);
  await crearRefreshToken(otro.id_usuario);

  await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: `/usuarios/${usuario.id_usuario}/sesiones`,
  });

  assert.strictEqual(await contarSesiones(otro.id_usuario), 1);
});

test("DELETE /usuarios/:id/sesiones sin sesiones devuelve 204", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioDePrueba(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: `/usuarios/${usuario.id_usuario}/sesiones`,
  });

  assert.strictEqual(res.statusCode, 204);
});

test("DELETE /usuarios/:id/sesiones de usuario inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: `/usuarios/${ID_INEXISTENTE}/sesiones`,
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /usuarios/:id/sesiones con id de texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/abc/sesiones",
  });

  assert.strictEqual(res.statusCode, 400);
});
