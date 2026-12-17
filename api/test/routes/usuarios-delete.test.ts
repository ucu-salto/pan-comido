import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import {
  crearUsuarioDePrueba,
  datosAleatorios,
  ID_INEXISTENTE,
} from "../usuarios-helper.ts";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";
import type { Usuario } from "../../src/models/usuarios-models.ts";

test("DELETE /usuarios/:id devuelve 204", async (t) => {
  const app = await build(t);
  const usuario = await usuariosRepository.create(datosAleatorios());

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });

  assert.strictEqual(res.statusCode, 204);
});

test("DELETE /usuarios/:id elimina al usuario de la base", async (t) => {
  const app = await build(t);
  const usuario = await usuariosRepository.create(datosAleatorios());

  await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });
  const enBase = await usuariosRepository.getById(usuario.id_usuario);

  assert.strictEqual(enBase, null);
});

test("DELETE /usuarios/:id hace que GET por id de 404", async (t) => {
  const app = await build(t);
  const usuario = await usuariosRepository.create(datosAleatorios());

  await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });
  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios/" + usuario.id_usuario });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /usuarios/:id saca al usuario del listado", async (t) => {
  const app = await build(t);
  const usuario = await usuariosRepository.create(datosAleatorios());

  await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });
  const res = await app.inject({ headers: headersAdmin(app), url: "/usuarios" });
  const usuarios: Usuario[] = JSON.parse(res.payload);
  const encontrado = usuarios.find((u) => u.id_usuario === usuario.id_usuario);

  assert.strictEqual(encontrado, undefined);
});

test("DELETE /usuarios/:id no afecta a otros usuarios", async (t) => {
  const app = await build(t);
  const aBorrar = await usuariosRepository.create(datosAleatorios());
  const aConservar = await crearUsuarioDePrueba(t);

  await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + aBorrar.id_usuario,
  });
  const enBase = await usuariosRepository.getById(aConservar.id_usuario);

  assert.deepStrictEqual(enBase, aConservar);
});

test("DELETE /usuarios/:id dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const usuario = await usuariosRepository.create(datosAleatorios());

  const primera = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });
  const segunda = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + usuario.id_usuario,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /usuarios/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/" + ID_INEXISTENTE,
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /usuarios/:id con texto como id devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({ headers: headersAdmin(app),
    method: "DELETE",
    url: "/usuarios/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});
