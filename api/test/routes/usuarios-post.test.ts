import { test } from "node:test";
import assert from "node:assert";
import { randomBytes } from "node:crypto";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import { myPool } from "../../src/db/database.ts";
import { borrarAlFinal, datosAleatorios } from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("POST /usuarios crea un usuario y devuelve 201", async (t) => {
  const app = await build(t);
  const datos = datosAleatorios();

  const res = await app.inject({ headers: headersAdmin(app),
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

  const res = await app.inject({ headers: headersAdmin(app),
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

    const res = await app.inject({ headers: headersAdmin(app),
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

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), rol: "JEFE" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con rol en minuscula devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), rol: "admin" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios acepta un username de 20 caracteres", async (t) => {
  const app = await build(t);
  const username20 = randomBytes(10).toString("hex");

  const res = await app.inject({ headers: headersAdmin(app),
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

  const res = await app.inject({ headers: headersAdmin(app),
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

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), email: email255 },
  });

  assert.strictEqual(email255.length, 255);
  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con username vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: "" },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("POST /usuarios con nombre vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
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

    const res = await app.inject({ headers: headersAdmin(app),
      method: "POST",
      url: "/usuarios",
      payload: datos,
    });

    assert.strictEqual(res.statusCode, 400);
  });
}

test("POST /usuarios con body vacio devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: {},
  });

  assert.strictEqual(res.statusCode, 400);
});

// ---------- contraseña al crear el usuario (#468) ----------

async function crearConPassword(app: any, password: unknown) {
  return await app.inject({
    headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), password },
  });
}

async function iniciarSesion(app: any, username: string, password: string) {
  return await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username, password },
  });
}

async function contarCredenciales(id_usuario: number): Promise<number> {
  const res = await myPool.query(
    "SELECT count(*)::int AS n FROM credenciales WHERE id_usuario = $1",
    [id_usuario],
  );
  return res.rows[0].n;
}

test("POST /usuarios con password crea el usuario y puede iniciar sesion", async (t) => {
  const app = await build(t);

  const res = await crearConPassword(app, "1234");
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);
  const login = await iniciarSesion(app, creado.username, "1234");

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(await contarCredenciales(creado.id_usuario), 1);
  assert.strictEqual(login.statusCode, 200);
});

test("POST /usuarios con password no entra con otra contraseña", async (t) => {
  const app = await build(t);

  const res = await crearConPassword(app, "1234");
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);
  const login = await iniciarSesion(app, creado.username, "9999");

  assert.strictEqual(login.statusCode, 401);
});

test("POST /usuarios no devuelve la contraseña ni su hash", async (t) => {
  const app = await build(t);

  const res = await crearConPassword(app, "1234");
  const creado = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);

  assert.strictEqual(creado.password, undefined);
  assert.strictEqual(creado.password_hash, undefined);
});

test("POST /usuarios sin password crea el usuario sin credenciales y no puede iniciar sesion", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: datosAleatorios(),
  });
  const creado: Usuario = JSON.parse(res.payload);
  borrarAlFinal(t, creado.id_usuario);
  const login = await iniciarSesion(app, creado.username, "1234");

  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(await contarCredenciales(creado.id_usuario), 0);
  assert.strictEqual(login.statusCode, 401);
});

for (const [descripcion, password] of [
  ["con menos de 4 digitos", "123"],
  ["con letras", "abcd"],
  ["con espacios", "12 34"],
  ["vacia", ""],
] as const) {
  test(`POST /usuarios con password ${descripcion} devuelve 400 y no crea el usuario`, async (t) => {
    const app = await build(t);
    const datos = datosAleatorios();

    const res = await app.inject({
      headers: headersAdmin(app),
      method: "POST",
      url: "/usuarios",
      payload: { ...datos, password },
    });
    const enBase = await myPool.query(
      "SELECT 1 FROM usuarios WHERE username = $1",
      [datos.username],
    );

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(enBase.rowCount, 0);
  });
}

test("POST /usuarios con password y username repetido devuelve 409 y no toca las credenciales del otro", async (t) => {
  const app = await build(t);
  const primero = await crearConPassword(app, "1234");
  const existente: Usuario = JSON.parse(primero.payload);
  borrarAlFinal(t, existente.id_usuario);

  const res = await app.inject({
    headers: headersAdmin(app),
    method: "POST",
    url: "/usuarios",
    payload: { ...datosAleatorios(), username: existente.username, password: "5678" },
  });
  const login = await iniciarSesion(app, existente.username, "1234");

  assert.strictEqual(res.statusCode, 409);
  assert.strictEqual(login.statusCode, 200);
});

