import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { myPool } from "../../src/db/database.ts";
import { crearUsuarioConPassword, PASSWORD } from "../auth-helper.ts";

const NUEVA = "5678";

async function login(app: any, username: string, password: string) {
  return await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username, password },
  });
}

async function cambiarPassword(app: any, token: string | null, payload: any) {
  return await app.inject({
    method: "PUT",
    url: "/auth/password",
    headers: token ? { authorization: "Bearer " + token } : {},
    payload,
  });
}

test("PUT /auth/password cambia la contraseña y devuelve 204", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });

  assert.strictEqual(res.statusCode, 204);
});

test("PUT /auth/password: despues solo entra con la contraseña nueva", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );
  await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });

  const conNueva = await login(app, usuario.username, NUEVA);
  const conVieja = await login(app, usuario.username, PASSWORD);

  assert.strictEqual(conNueva.statusCode, 200);
  assert.strictEqual(conVieja.statusCode, 401);
});

test("PUT /auth/password cierra las otras sesiones (borra los refresh tokens)", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );
  await login(app, usuario.username, PASSWORD);

  await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });
  const res = await myPool.query(
    "SELECT count(*)::int AS cantidad FROM refresh_tokens WHERE id_usuario = $1",
    [usuario.id_usuario],
  );

  assert.strictEqual(res.rows[0].cantidad, 0);
});

test("PUT /auth/password con la contraseña actual incorrecta devuelve 400 y no cambia nada", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_actual: "9999",
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });
  const sigueIgual = await login(app, usuario.username, PASSWORD);

  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(sigueIgual.statusCode, 200);
});

test("PUT /auth/password con contraseñas nuevas distintas devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: NUEVA,
    password_repetida: "8765",
  });
  const sigueIgual = await login(app, usuario.username, PASSWORD);

  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(sigueIgual.statusCode, 200);
});

test("PUT /auth/password con una contraseña nueva de menos de 4 digitos devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: "123",
    password_repetida: "123",
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /auth/password con una contraseña nueva con letras devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_actual: PASSWORD,
    password_nueva: "abcd",
    password_repetida: "abcd",
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /auth/password sin password_actual devuelve 400", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);
  const { token } = JSON.parse(
    (await login(app, usuario.username, PASSWORD)).payload,
  );

  const res = await cambiarPassword(app, token, {
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /auth/password sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await cambiarPassword(app, null, {
    password_actual: PASSWORD,
    password_nueva: NUEVA,
    password_repetida: NUEVA,
  });

  assert.strictEqual(res.statusCode, 401);
});
