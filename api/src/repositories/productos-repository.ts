import { myPool } from "../db/database.ts";
import type { Producto, ProductoInput } from "../models/producto-model.ts";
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

  async create(producto: ProductoInput): Promise<Producto> {
    const resultado = await myPool.query<Producto>(
      `INSERT INTO productos
        (nombre, descripcion, peso_masa_pronta, peso_unitario, precio_unitario, cantidad_por_lata)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        producto.nombre,
        producto.descripcion ?? null,
        producto.peso_masa_pronta,
        producto.peso_unitario,
        producto.precio_unitario,
        producto.cantidad_por_lata,
      ],
    );
    return resultado.rows[0];
  }

  async replace(
    id_producto: number,
    producto: ProductoInput,
  ): Promise<Producto | null> {
    const resultado = await myPool.query<Producto>(
      `UPDATE productos SET
        nombre = $1,
        descripcion = $2,
        peso_masa_pronta = $3,
        peso_unitario = $4,
        precio_unitario = $5,
        cantidad_por_lata = $6
       WHERE id_producto = $7
       RETURNING *`,
      [
        producto.nombre,
        producto.descripcion ?? null,
        producto.peso_masa_pronta,
        producto.peso_unitario,
        producto.precio_unitario,
        producto.cantidad_por_lata,
        id_producto,
      ],
    );
    return resultado.rows[0] ?? null;
  }

  async update(
    id_producto: number,
    producto: Partial<ProductoInput>,
  ): Promise<Producto | null> {
    const resultado = await myPool.query<Producto>(
      `UPDATE productos SET
        nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion),
        peso_masa_pronta = COALESCE($3, peso_masa_pronta),
        peso_unitario = COALESCE($4, peso_unitario),
        precio_unitario = COALESCE($5, precio_unitario),
        cantidad_por_lata = COALESCE($6, cantidad_por_lata)
       WHERE id_producto = $7
       RETURNING *`,
      [
        producto.nombre ?? null,
        producto.descripcion ?? null,
        producto.peso_masa_pronta ?? null,
        producto.peso_unitario ?? null,
        producto.precio_unitario ?? null,
        producto.cantidad_por_lata ?? null,
        id_producto,
      ],
    );
    return resultado.rows[0] ?? null;
  }

  async delete(id_producto: number): Promise<boolean> {
    const resultado = await myPool.query(
      "UPDATE productos SET fecha_desactivado = NOW() WHERE id_producto = $1",
      [id_producto],
    );
    return resultado.rowCount === 1;
  }
}

export const productosRepository = new ProductosRepository();
