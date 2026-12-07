import type { Static } from "typebox";
import { myPool } from "../db/database.ts";
import {
  MetodoPago,
  type Pago,
  type PagoInput,
  type PagoUpdate,
} from "../models/pagos-model.ts";

type PagoRow = {
  id_pedido: number | string;
  numero_pago: number | string;
  importe: number | string;
  fecha: Date | string;
  metodo_pago: Static<typeof MetodoPago>;
  id_usuario: number | string | null;
};

function mapearPago(fila: PagoRow): Pago {
  return {
    id_pedido: Number(fila.id_pedido),
    numero_pago: Number(fila.numero_pago),
    importe: Number(fila.importe),
    fecha: new Date(fila.fecha).toISOString(),
    metodo_pago: fila.metodo_pago,
    id_usuario: fila.id_usuario === null ? null : Number(fila.id_usuario),
  };
}

class PagosRepository {
  async getAll(): Promise<Pago[]> {
    const resultado = await myPool.query(
      `SELECT id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario
       FROM pagos
       ORDER BY id_pedido, numero_pago`,
    );
    return resultado.rows.map(mapearPago);
  }

  async getByOrder(id_pedido: number): Promise<Pago[]> {
    const resultado = await myPool.query(
      `SELECT id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario
       FROM pagos
       WHERE id_pedido = $1
       ORDER BY numero_pago`,
      [id_pedido],
    );
    return resultado.rows.map(mapearPago);
  }

  async getById(
    id_pedido: number,
    numero_pago: number,
  ): Promise<Pago | null> {
    const resultado = await myPool.query(
      `SELECT id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario
       FROM pagos
       WHERE id_pedido = $1 AND numero_pago = $2`,
      [id_pedido, numero_pago],
    );
    return resultado.rows[0] ? mapearPago(resultado.rows[0]) : null;
  }

  async create(
    datos: PagoInput,
    contexto: Pick<
      Pago,
      "id_pedido" | "numero_pago" | "fecha" | "id_usuario"
    >,
  ): Promise<Pago> {
    const resultado = await myPool.query(
      `INSERT INTO pagos
       (id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario`,
      [
        contexto.id_pedido,
        contexto.numero_pago,
        datos.importe,
        contexto.fecha,
        datos.metodo_pago,
        contexto.id_usuario,
      ],
    );
    return mapearPago(resultado.rows[0]);
  }

  async update(
    id_pedido: number,
    numero_pago: number,
    entity: PagoUpdate,
  ): Promise<Pago | null> {
    const resultado = await myPool.query(
      `UPDATE pagos SET
         importe = COALESCE($3, importe),
         metodo_pago = COALESCE($4, metodo_pago),
         id_usuario = COALESCE($5, id_usuario)
       WHERE id_pedido = $1 AND numero_pago = $2
       RETURNING id_pedido, numero_pago, importe, fecha, metodo_pago, id_usuario`,
      [
        id_pedido,
        numero_pago,
        entity.importe,
        entity.metodo_pago,
        entity.id_usuario,
      ],
    );
    return resultado.rows[0] ? mapearPago(resultado.rows[0]) : null;
  }

  async delete(id_pedido: number, numero_pago: number): Promise<boolean> {
    const resultado = await myPool.query(
      "DELETE FROM pagos WHERE id_pedido = $1 AND numero_pago = $2",
      [id_pedido, numero_pago],
    );
    return (resultado.rowCount ?? 0) > 0;
  }
}

export const pagosRepository = new PagosRepository();
