import type { Ingrediente, IngredienteInput } from "../models/ingredientes-models.ts";
import type { BaseRepository } from "./base-repo.ts";


class IngredientesRepository implements BaseRepository<Ingrediente> {
  public async getAll(): Promise<Ingrediente[]> {
    throw new Error("No implementado");
  }

  public async getById(id_ingrediente: number): Promise<Ingrediente | null> {
    throw new Error("No implementado");
  }

  public async create(datos: IngredienteInput): Promise<Ingrediente> {
    throw new Error("No implementado");
  }

  public async update(
    id_ingrediente: number,
    datos: Partial<Ingrediente>,
  ): Promise<Ingrediente | null> {
    throw new Error("No implementado");
  }

  public async delete(id_ingrediente: number): Promise<boolean> {
    throw new Error("No implementado");
  }
}

export const ingredientesRepository = new IngredientesRepository();
