import { myPool } from "../db/database.ts";
import type { Usuario } from "../models/usuarios-models.ts";

// Lo que sale de decodificar el refresh token (fastify.jwt.decode)
type RefreshDecodificado = {
  id_usuario: number;
  jti: string;
  exp: number; // segundos desde 1970
};

class AuthRepository {
  // Igual que usernameLogin, pero busca al cliente por su teléfono.
  // clientes.id_cliente es el mismo id que usuarios.id_usuario.
  async telefonoLogin(
    telefono: string,
    password: string,
  ): Promise<Usuario | null> {
    const res = await myPool.query(
      `SELECT u.* FROM usuarios u
       JOIN clientes cl ON cl.id_cliente = u.id_usuario
       JOIN credenciales c ON c.id_usuario = u.id_usuario
       WHERE cl.telefono = $1
         AND u.activo
         AND c.password_hash = crypt($2, c.password_hash)`,
      [telefono, password],
    );
    if (res.rows.length === 0) {
      return null;
    }
    return res.rows[0];
  }

  async usernameLogin(
    username: string,
    password: string,
  ): Promise<Usuario | null> {
    const res = await myPool.query(
      `SELECT u.* FROM usuarios u
       JOIN credenciales c ON c.id_usuario = u.id_usuario
       WHERE u.username = $1
         AND u.activo
         AND c.password_hash = crypt($2, c.password_hash)`,
      [username, password],
    );
    if (res.rows.length === 0) {
      return null;
    }
    return res.rows[0];
  }

  // Guarda el refresh token (JWT) en la base: el jti es la clave
  // y del token guardamos solo el hash.
  async addRefreshToken(
    usuario: RefreshDecodificado,
    refreshToken: string,
  ): Promise<void> {
    await myPool.query(
      `INSERT INTO refresh_tokens (jti, id_usuario, token_hash, expires_at)
       VALUES ($1, $2, encode(digest($3, 'sha256'), 'hex'), to_timestamp($4))`,
      [usuario.jti, usuario.id_usuario, refreshToken, usuario.exp],
    );
  }

  // Devuelve true si el refresh token está guardado en la base y no venció
  async verifyRefreshToken(
    usuario: { id_usuario: number; jti?: string },
    refreshToken: string,
  ): Promise<boolean> {
    const res = await myPool.query(
      `SELECT jti FROM refresh_tokens
       WHERE jti = $1
         AND id_usuario = $2
         AND token_hash = encode(digest($3, 'sha256'), 'hex')
         AND expires_at > now()`,
      [usuario.jti, usuario.id_usuario, refreshToken],
    );
    return res.rows.length > 0;
  }

  async removeRefreshToken(usuario: { jti?: string }): Promise<boolean> {
    const res = await myPool.query(
      `DELETE FROM refresh_tokens WHERE jti = $1`,
      [usuario.jti],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }
}

export const authRepository = new AuthRepository();
