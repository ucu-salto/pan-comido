import { myPool } from "../db/database.ts";
import type {
  Ingrediente,
  IngredienteInput,
} from "../models/ingredientes-models.ts";
import type { BaseRepository } from "./base-repo.ts";

class IngredientesRepository implements BaseRepository<Ingrediente> {
  async getAll(): Promise<Ingrediente[]> {
    const resultado = await myPool.query<Ingrediente>(
      "SELECT * FROM ingredientes ORDER BY id_ingrediente",
    );
    return resultado.rows;
  }

  async getById(id_ingrediente: number): Promise<Ingrediente | null> {
    const resultado = await myPool.query<Ingrediente>(
      "SELECT * FROM ingredientes WHERE id_ingrediente = $1",
      [id_ingrediente],
    );
    return resultado.rows[0] ?? null;
  }

  async create(datos: IngredienteInput): Promise<Ingrediente> {
    const resultado = await myPool.query<Ingrediente>(
      "INSERT INTO ingredientes (nombre) VALUES ($1) RETURNING *",
      [datos.nombre],
    );
    return resultado.rows[0];
  }

  async update(
    id_ingrediente: number,
    datos: IngredienteInput,
  ): Promise<Ingrediente | null> {
    const resultado = await myPool.query<Ingrediente>(
      `UPDATE ingredientes SET nombre = $1
       WHERE id_ingrediente = $2
       RETURNING *`,
      [datos.nombre, id_ingrediente],
    );
    return resultado.rows[0] ?? null;
  }

  async delete(id_ingrediente: number): Promise<boolean> {
    const resultado = await myPool.query(
      "DELETE FROM ingredientes WHERE id_ingrediente = $1",
      [id_ingrediente],
    );
    return resultado.rowCount === 1;
  }
}

export const ingredientesRepository = new IngredientesRepository();
