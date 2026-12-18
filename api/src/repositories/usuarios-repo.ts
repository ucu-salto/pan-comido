import { myPool } from "../db/database.ts";
import type { Usuario, UsuarioInput } from "../models/usuarios-models.ts";
import type { BaseRepository } from "./base-repo.ts";

class UsuariosRepository implements BaseRepository<Usuario> {
  async getAll(): Promise<Usuario[]> {
    const res = await myPool.query<Usuario>(
      `SELECT u.*
       FROM usuarios u
       LEFT JOIN clientes c ON c.id_cliente = u.id_usuario
       WHERE c.id_cliente IS NULL
         AND u.rol <> 'CLIENTE'
       ORDER BY u.id_usuario`,
    );
    return res.rows;
  }

  async getById(id_usuario: number): Promise<Usuario | null> {
    const res = await myPool.query(
      "SELECT * FROM usuarios WHERE id_usuario = $1",
      [id_usuario],
    );
    if (res.rows.length === 0) {
      return null;
    }
    return res.rows[0];
  }

  // Con password crea tambien sus credenciales, en la misma transaccion: si algo
  // falla no queda un usuario sin contrasena a medio crear.
  async create(entity: UsuarioInput, password?: string): Promise<Usuario> {
    const datos = [entity.username, entity.nombre, entity.email, entity.rol];
    const insertar =
      "INSERT INTO usuarios (username, nombre, email, rol) VALUES ($1, $2, $3, $4) RETURNING *";
    if (!password) {
      const res = await myPool.query(insertar, datos);
      return res.rows[0];
    }

    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(insertar, datos);
      const usuario: Usuario = res.rows[0];
      await client.query(
        `INSERT INTO credenciales (id_usuario, password_hash)
         VALUES ($1, crypt($2, gen_salt('bf')))`,
        [usuario.id_usuario, password],
      );
      await client.query("COMMIT");
      return usuario;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async update(
    id_usuario: number,
    entity: Partial<UsuarioInput>,
  ): Promise<Usuario | null> {
    const res = await myPool.query(
      ` UPDATE usuarios 
        SET username = COALESCE($2, username), 
        nombre = COALESCE($3, nombre), 
        email = COALESCE($4, email), 
        rol = COALESCE($5, rol) 
        WHERE id_usuario = $1 
        RETURNING *`,
      [id_usuario, entity.username, entity.nombre, entity.email, entity.rol],
    );
    if (res.rows.length === 0) {
      return null;
    }
    return res.rows[0];
  }

  async delete(id_usuario: number): Promise<boolean> {
    const res = await myPool.query(
      "DELETE FROM usuarios WHERE id_usuario = $1",
      [id_usuario],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }

  async activate(id_usuario: number): Promise<boolean> {
    const res = await myPool.query(
      "UPDATE usuarios SET fecha_desactivado = NULL WHERE id_usuario = $1",
      [id_usuario],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }

  async deactivate(id_usuario: number): Promise<boolean> {
    const res = await myPool.query(
      "UPDATE usuarios SET fecha_desactivado = now() WHERE id_usuario = $1",
      [id_usuario],
    );
    return res.rowCount !== null && res.rowCount > 0;
  }

  // Cierra todas las sesiones del usuario: borra todos sus refresh tokens
  async revocarSesiones(id_usuario: number): Promise<void> {
    await myPool.query("DELETE FROM refresh_tokens WHERE id_usuario = $1", [
      id_usuario,
    ]);
  }
}

export const usuariosRepository = new UsuariosRepository();
