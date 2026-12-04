import { myPool } from "../db/database.ts";
import type { Pago } from "../models/pagos-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class PagosRepository implements BaseRepository<Pago> {
  async getAll(): Promise<Pago[]> {
    const resultado = await myPool.query(
      `SELECT id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario
       FROM pagos
       ORDER BY id_pedido, numero_pago`,
    );
    return resultado.rows.map((fila: any) => ({
      id_pedido: Number(fila.id_pedido),
      numero_pago: Number(fila.numero_pago),
      importe: Number(fila.importe),
      fecha: new Date(fila.fecha).toISOString(),
      metodo_pago: fila.metodo_pago,
      id_usuario: Number(fila.id_usuario),
    }));
  }

  async getById(id_pedido: number): Promise<Pago | null> {
    const resultado = await myPool.query(
      `SELECT id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario
       FROM pagos
       WHERE id_pedido = $1
       ORDER BY numero_pago
       LIMIT 1`,
      [id_pedido],
    );
    if (resultado.rows.length === 0) {
      return null;
    }
    const fila = resultado.rows[0];
    return {
      id_pedido: Number(fila.id_pedido),
      numero_pago: Number(fila.numero_pago),
      importe: Number(fila.importe),
      fecha: new Date(fila.fecha).toISOString(),
      metodo_pago: fila.metodo_pago,
      id_usuario: Number(fila.id_usuario),
    };
  }

  async create(entity: Pago): Promise<Pago> {
    const resultado = await myPool.query(
      `INSERT INTO pagos
       (id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario`,
      [
        entity.id_pedido,
        entity.numero_pago,
        entity.importe,
        entity.fecha,
        entity.metodo_pago,
        entity.id_usuario,
      ],
    );
    const fila = resultado.rows[0];
    return {
      id_pedido: Number(fila.id_pedido),
      numero_pago: Number(fila.numero_pago),
      importe: Number(fila.importe),
      fecha: new Date(fila.fecha).toISOString(),
      metodo_pago: fila.metodo_pago,
      id_usuario: Number(fila.id_usuario),
    };
  }

  async update(
    id_pedido: number,
    entity: Partial<Pago>,
  ): Promise<Pago | null> {
    const resultado = await myPool.query(
      `UPDATE pagos SET
         numero_pago = COALESCE($2, numero_pago),
         importe = COALESCE($3, importe),
         fecha = COALESCE($4, fecha),
         metodo_pago = COALESCE($5, metodo_pago),
         id_usuario = COALESCE($6, id_usuario)
       WHERE id_pedido = $1
       RETURNING id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario`,
      [
        id_pedido,
        entity.numero_pago,
        entity.importe,
        entity.fecha,
        entity.metodo_pago,
        entity.id_usuario,
      ],
    );
    if (resultado.rows.length === 0) {
      return null;
    }
    const fila = resultado.rows[0];
    return {
      id_pedido: Number(fila.id_pedido),
      numero_pago: Number(fila.numero_pago),
      importe: Number(fila.importe),
      fecha: new Date(fila.fecha).toISOString(),
      metodo_pago: fila.metodo_pago,
      id_usuario: Number(fila.id_usuario),
    };
  }

  async delete(id_pedido: number): Promise<boolean> {
    const resultado = await myPool.query(
      "DELETE FROM pagos WHERE id_pedido = $1",
      [id_pedido],
    );
    return (resultado.rowCount ?? 0) > 0;
  }
}

export const pagosRepository = new PagosRepository();
