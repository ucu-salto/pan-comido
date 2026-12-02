import type { Producto, ProductoInput } from "../Models/producto-model.ts";

export const productosRepository = {
  async getAll(): Promise<Producto[]> {
    throw new Error("No implementado");
  },

  async getById(id_producto: number): Promise<Producto | undefined> {
    throw new Error("No implementado");
  },

  async create(datos: ProductoInput): Promise<Producto> {
    throw new Error("No implementado");
  },

  async update(
    id_producto: number,
    datos: ProductoInput,
  ): Promise<Producto | undefined> {
    throw new Error("No implementado");
  },

  async delete(id_producto: number): Promise<Producto | undefined> {
    throw new Error("No implementado");
  },
};
