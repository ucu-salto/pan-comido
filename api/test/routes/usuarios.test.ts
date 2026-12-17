import { after, before, test } from "node:test";
import { build } from "../helper.js";
import { headersAdmin } from "../auth-helper.ts";
import assert from "node:assert";
import type {
  Usuario,
  UsuarioInput,
} from "../../src/models/usuarios-models.ts";
import { randomBytes } from "node:crypto";
import { usuariosRepository } from "../../src/repositories/usuarios-repo.ts";

before(async () => {
  console.log("BEFORE usuarios tests");
});

after(async () => {
  console.log("AFTER usuarios tests");
});

test("default root route", async (t) => {
  //ARRANGE
  const app = await build(t);
  const aleatorio: string = randomBytes(10).toString("hex");
  const datosUsuario: UsuarioInput = {
    username: aleatorio,
    nombre: aleatorio,
    email: aleatorio + "@test.com",
    rol: "ADMIN",
  };
  const usuarioCreado = await usuariosRepository.create(datosUsuario);

  //ACT
  const res = await app.inject({ headers: headersAdmin(app),
    url: "/usuarios",
  });
  const usuarios: Usuario[] = JSON.parse(res.payload);
  const usuarioEnListado = usuarios.find(
    (u) => u.id_usuario === usuarioCreado.id_usuario,
  );

  //ASSERT
  assert.deepStrictEqual(usuarioEnListado, usuarioCreado);
});
