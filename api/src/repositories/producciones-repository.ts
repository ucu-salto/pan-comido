import type { Produccion, ProduccionInput } from "../models/produccion-model.ts";

export const produccionesRepository = {
  async getAll(): Promise<Produccion[]> {
    throw new Error("No implementado");
  },

  async getById(id_produccion: number): Promise<Produccion | undefined> {
    throw new Error("No implementado");
  },

  async create(datos: ProduccionInput): Promise<Produccion> {
    throw new Error("No implementado");
  },

  async update(
    id_produccion: number,
    datos: Partial<ProduccionInput>,
  ): Promise<Produccion | undefined> {
    throw new Error("No implementado");
  },

  async delete(id_produccion: number): Promise<Produccion | undefined> {
    throw new Error("No implementado");
  },
};
