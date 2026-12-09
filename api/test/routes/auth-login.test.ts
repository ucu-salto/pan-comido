import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { crearUsuarioConPassword, PASSWORD } from "../auth-helper.ts";

test("POST /auth/login/username devuelve 200 y el token", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: usuario.username, password: PASSWORD },
  });
  const body = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(typeof body.token, "string");
});

test("POST /auth/login/username setea la cookie refreshToken", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: usuario.username, password: PASSWORD },
  });
  const cookie = res.cookies.find(
    (c: { name: string }) => c.name === "refreshToken",
  );

  assert.ok(cookie);
  assert.strictEqual(cookie.httpOnly, true);
  assert.strictEqual(cookie.path, "/api/auth");
});

test("POST /auth/login/username con contraseña incorrecta devuelve 401", async (t) => {
  const app = await build(t);
  const usuario = await crearUsuarioConPassword(t);

  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: usuario.username, password: "incorrecta" },
  });

  assert.strictEqual(res.statusCode, 401);
});

test("POST /auth/login/username con usuario inexistente devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "noexiste", password: PASSWORD },
  });

  assert.strictEqual(res.statusCode, 401);
});

test("POST /auth/login/username sin password devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "admin" },
  });

  assert.strictEqual(res.statusCode, 400);
});
