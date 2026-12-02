import type { Ingrediente, IngredienteInput } from "../models/ingredientes-models.ts";

export const ingredientesRepository = {
  async getAll(): Promise<Ingrediente[]> {
    throw new Error("No implementado");
  },

  async getById(id_ingrediente: number): Promise<Ingrediente | undefined> {
    throw new Error("No implementado");
  },

  async create(datos: IngredienteInput): Promise<Ingrediente> {
    throw new Error("No implementado");
  },

  async update(
    id_ingrediente: number,
    datos: IngredienteInput,
  ): Promise<Ingrediente | undefined> {
    throw new Error("No implementado");
  },

  async delete(id_ingrediente: number): Promise<Ingrediente | undefined> {
    throw new Error("No implementado");
  },
};