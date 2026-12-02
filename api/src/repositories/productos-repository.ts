import { myPool } from "../db/database.ts";
import type { Producto } from "../models/producto-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class ProductosRepository implements BaseRepository<Producto> {
  async getAll(): Promise<Producto[]> {
    const resultado = await myPool.query<Producto>(
      "SELECT * FROM productos ORDER BY id_producto",
    );
    return resultado.rows;
  }

  async getById(id_producto: number): Promise<Producto | null> {
    const resultado = await myPool.query<Producto>(
      "SELECT * FROM productos WHERE id_producto = $1",
      [id_producto],
    );
    return resultado.rows[0] ?? null;
  }

  async create(producto: Producto): Promise<Producto> {
    throw new Error("No implementado");
  }

  async update(
    id_producto: number,
    producto: Partial<Producto>,
  ): Promise<Producto | null> {
    throw new Error("No implementado");
  }

  async delete(id_producto: number): Promise<boolean> {
    throw new Error("No implementado");
  }
}

export const productosRepository = new ProductosRepository();
