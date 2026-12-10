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

  // El usuario cambia su propia contraseña.
  async cambiarPassword(
    id_usuario: number,
    password_actual: string,
    password_nueva: string,
  ): Promise<boolean> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(
        `UPDATE credenciales
         SET password_hash = crypt($3, gen_salt('bf')),
             fecha_actualizacion = now()
         WHERE id_usuario = $1
           AND password_hash = crypt($2, password_hash)`,
        [id_usuario, password_actual, password_nueva],
      );
      if (res.rowCount === 0) {
        await client.query("ROLLBACK");
        return false;
      }
      await client.query(`DELETE FROM refresh_tokens WHERE id_usuario = $1`, [
        id_usuario,
      ]);
      await client.query("COMMIT");
      return true;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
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

  // El admin restablece la contraseña de un usuario:
  // se crea o se reemplaza en credenciales y se borran todos sus refresh tokens.
  async restablecerPassword(
    id_usuario: number,
    password: string,
  ): Promise<void> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO credenciales (id_usuario, password_hash)
         VALUES ($1, crypt($2, gen_salt('bf')))
         ON CONFLICT (id_usuario) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             fecha_actualizacion = now()`,
        [id_usuario, password],
      );
      await client.query(`DELETE FROM refresh_tokens WHERE id_usuario = $1`, [
        id_usuario,
      ]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

export const authRepository = new AuthRepository();
