import type { Usuarios } from "../models/usuarios-models.ts";
import type { BaseRepository } from "./base-repo.ts";

class UsuariosRepository implements BaseRepository<Usuarios> {
  getAll(): Promise<Usuarios[]> {
    throw new Error("Method not implemented.");
  }
  getById(id: number): Promise<Usuarios | null> {
    throw new Error("Method not implemented.");
  }
  create(entity: Usuarios): Promise<Usuarios> {
    throw new Error("Method not implemented.");
  }
  update(id: number, entity: Partial<Usuarios>): Promise<Usuarios | null> {
    throw new Error("Method not implemented.");
  }
  delete(id: number): Promise<boolean> {
    throw new Error("Method not implemented.");
  }
}
