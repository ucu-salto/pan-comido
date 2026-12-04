import { myPool } from "../db/database.ts";
import type {
  ProductoIngrediente,
  ProductoIngredienteDetalle,
  ProductoIngredienteInput,
} from "../models/producto-ingredientes-model.ts";

class ProductoIngredientesRepository {
  async getByProducto(
    id_producto: number,
  ): Promise<ProductoIngredienteDetalle[]> {
    const resultado = await myPool.query<ProductoIngredienteDetalle>(
      `SELECT pi.id_producto, pi.id_ingrediente, i.nombre, pi.cantidad
       FROM producto_ingredientes pi
       JOIN ingredientes i ON i.id_ingrediente = pi.id_ingrediente
       WHERE pi.id_producto = $1
       ORDER BY i.nombre`,
      [id_producto],
    );
    return resultado.rows;
  }

  async getByIds(
    id_producto: number,
    id_ingrediente: number,
  ): Promise<ProductoIngrediente | null> {
    const resultado = await myPool.query<ProductoIngrediente>(
      `SELECT * FROM producto_ingredientes
       WHERE id_producto = $1 AND id_ingrediente = $2`,
      [id_producto, id_ingrediente],
    );
    return resultado.rows[0] ?? null;
  }

  async create(
    id_producto: number,
    datos: ProductoIngredienteInput,
  ): Promise<ProductoIngrediente> {
    const resultado = await myPool.query<ProductoIngrediente>(
      `INSERT INTO producto_ingredientes
        (id_producto, id_ingrediente, cantidad)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id_producto, datos.id_ingrediente, datos.cantidad],
    );
    return resultado.rows[0];
  }

  async update(
    id_producto: number,
    id_ingrediente: number,
    cantidad: number,
  ): Promise<ProductoIngrediente | null> {
    const resultado = await myPool.query<ProductoIngrediente>(
      `UPDATE producto_ingredientes SET cantidad = $1
       WHERE id_producto = $2 AND id_ingrediente = $3
       RETURNING *`,
      [cantidad, id_producto, id_ingrediente],
    );
    return resultado.rows[0] ?? null;
  }

  async delete(
    id_producto: number,
    id_ingrediente: number,
  ): Promise<boolean> {
    const resultado = await myPool.query(
      `DELETE FROM producto_ingredientes
       WHERE id_producto = $1 AND id_ingrediente = $2`,
      [id_producto, id_ingrediente],
    );
    return resultado.rowCount === 1;
  }
}

export const productoIngredientesRepository =
  new ProductoIngredientesRepository();
