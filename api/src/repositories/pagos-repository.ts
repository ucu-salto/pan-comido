import type { Static } from "typebox";
import { myPool } from "../db/database.ts";
import {
  MetodoPago,
  type Pago,
  type PagoInput,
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
    return mapearPago(resultado.rows[0]);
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
    return mapearPago(resultado.rows[0]);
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
