import { myPool } from "../db/database.ts";
import type { Usuario } from "../models/usuarios-models.ts";
import type { BaseRepository } from "./base-repo.ts";

class UsuariosRepository implements BaseRepository<Usuario> {
  async getAll(): Promise<Usuario[]> {
    const res = await myPool.query("SELECT * FROM usuarios");
    return res.rows;
  }

  async getById(id_usuario: number): Promise<Usuario | null> {
    const res = await myPool.query("SELECT * FROM usuarios WHERE id = $1", [
      id_usuario,
    ]);
    return res.rows[0];
  }

  async create(entity: Usuario): Promise<Usuario> {
    throw new Error("Method not implemented.");
  }

  update(
    id_usuario: number,
    entity: Partial<Usuario>,
  ): Promise<Usuario | null> {
    throw new Error("Method not implemented.");
  }

  async delete(id_usuario: number): Promise<boolean> {
    throw new Error("Method not implemented.");
  }
}

export const usuariosRepository = new UsuariosRepository();
