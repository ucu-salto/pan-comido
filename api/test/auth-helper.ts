import type { TestContext } from "./helper.ts";
import type { Usuario } from "../src/models/usuarios-models.ts";
import { myPool } from "../src/db/database.ts";
import { usuariosRepository } from "../src/repositories/usuarios-repo.ts";
import { borrarAlFinal, datosAleatorios } from "./usuarios-helper.ts";

export const PASSWORD = "1234";

export async function crearUsuarioConPassword(
  t: TestContext,
): Promise<Usuario> {
  const usuario = await usuariosRepository.create(datosAleatorios());
  borrarAlFinal(t, usuario.id_usuario);
  await myPool.query(
    `INSERT INTO credenciales (id_usuario, password_hash)
     VALUES ($1, crypt($2, gen_salt('bf')))`,
    [usuario.id_usuario, PASSWORD],
  );
  return usuario;
}

// Header Authorization con un access token firmado para un usuario del rol pedido.
// Las rutas con tieneRol solo verifican el token, no buscan al usuario en la base.
export function headersConRol(
  app: any,
  rol: Usuario["rol"],
): { authorization: string } {
  const token = app.jwt.sign({ id_usuario: 1, username: "test-" + rol, rol });
  return { authorization: "Bearer " + token };
}

export function headersAdmin(app: any): { authorization: string } {
  return headersConRol(app, "ADMIN");
}
