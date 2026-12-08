import { randomBytes } from "node:crypto";
import { myPool } from "../db/database.ts";
import type { Usuario } from "../models/usuarios-models.ts";

const DIAS_REFRESH = 7;

// Lo que sale de decodificar el refresh token (fastify.jwt.decode)
type RefreshDecodificado = {
  id_usuario: number;
  jti: string;
  exp: number; // segundos desde 1970
};

class AuthRepository {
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

  async crearRefreshToken(id_usuario: number): Promise<string> {
    const token = randomBytes(32).toString("hex");
    await myPool.query(
      `INSERT INTO refresh_tokens (jti, id_usuario, token_hash, expires_at)
       VALUES (gen_random_uuid(), $1, encode(digest($2, 'sha256'), 'hex'),
               now() + make_interval(days => $3))`,
      [id_usuario, token, DIAS_REFRESH],
    );
    return token;
  }

  async buscarRefreshToken(token: string): Promise<number | null> {
    const res = await myPool.query(
      `SELECT id_usuario FROM refresh_tokens
       WHERE token_hash = encode(digest($1, 'sha256'), 'hex')
         AND expires_at > now()`,
      [token],
    );
    if (res.rows.length === 0) {
      return null;
    }
    return res.rows[0].id_usuario;
  }

  async borrarRefreshToken(token: string): Promise<boolean> {
    const res = await myPool.query(
      `DELETE FROM refresh_tokens
       WHERE token_hash = encode(digest($1, 'sha256'), 'hex')`,
      [token],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }
}

export const authRepository = new AuthRepository();
