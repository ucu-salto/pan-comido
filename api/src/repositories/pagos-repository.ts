import { myPool } from "../db/database.ts";
import type {
  Deudor,
  FiltroDeuda,
  Pago,
  PagoInput,
} from "../models/pagos-model.ts";
import type { Usuario } from "../models/usuarios-models.ts";

type PagoErrorCode =
  | "PEDIDO_NO_ENCONTRADO"
  | "IMPORTE_INVALIDO"
  | "SALDO_INSUFICIENTE"
  | "USUARIO_NO_AUTORIZADO"
  | "FILTRO_INVALIDO";

type UsuarioAutorizado = Pick<Usuario, "id_usuario" | "rol">;

export class PagoRepositoryError extends Error {
  readonly code: PagoErrorCode;

  constructor(
    code: PagoErrorCode,
    message: string,
  ) {
    super(message);
    this.code = code;
    this.name = "PagoRepositoryError";
  }
}

interface PagoRow extends Omit<Pago, "importe" | "fecha"> {
  importe: number | string;
  fecha: Date | string;
}

interface DeudorRow extends Omit<
  Deudor,
  "importe" | "saldo" | "fecha_creacion" | "fecha_entrega" | "fecha_entregado"
> {
  importe: number | string;
  saldo: number | string;
  fecha_creacion: Date | string;
  fecha_entrega: Date | string;
  fecha_entregado: Date | string | null;
}

function toIsoString(value: Date | string): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function toPago(row: PagoRow): Pago {
  return {
    ...row,
    importe: Number(row.importe),
    fecha: toIsoString(row.fecha),
  };
}

function toDeudor(row: DeudorRow): Deudor {
  return {
    ...row,
    importe: Number(row.importe),
    saldo: Number(row.saldo),
    fecha_creacion: toIsoString(row.fecha_creacion),
    fecha_entrega: toIsoString(row.fecha_entrega),
    fecha_entregado:
      row.fecha_entregado === null ? null : toIsoString(row.fecha_entregado),
  };
}

class PagosRepository {
  tienePermisoGestionPagos(usuario: UsuarioAutorizado): boolean {
    return usuario.rol === "ADMIN" || usuario.rol === "RECEPCION";
  }

  esPagoTotal(importe: number, saldoPendiente: number): boolean {
    if (!Number.isFinite(importe) || !Number.isFinite(saldoPendiente)) {
      return false;
    }

    const importeEnDecimos = Math.round(importe * 10);
    const saldoEnDecimos = Math.round(saldoPendiente * 10);
    const precisionValida =
      Math.abs(importe * 10 - importeEnDecimos) < 1e-8 &&
      Math.abs(saldoPendiente * 10 - saldoEnDecimos) < 1e-8;

    return precisionValida && importeEnDecimos === saldoEnDecimos;
  }

  async create(
    id_pedido: number,
    pago: PagoInput,
    usuario: UsuarioAutorizado,
  ): Promise<Pago> {
    if (!this.tienePermisoGestionPagos(usuario)) {
      throw new PagoRepositoryError(
        "USUARIO_NO_AUTORIZADO",
        "El usuario no tiene permiso para gestionar pagos",
      );
    }

    if (!Number.isFinite(pago.importe) || pago.importe <= 0) {
      throw new PagoRepositoryError(
        "IMPORTE_INVALIDO",
        "El importe debe ser mayor que cero",
      );
    }

    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      const pedidoResult = await client.query<{ id_cliente: number }>(
        "SELECT id_cliente FROM pedidos WHERE id_pedido = $1 FOR UPDATE",
        [id_pedido],
      );
      const pedido = pedidoResult.rows[0];
      if (!pedido) {
        throw new PagoRepositoryError(
          "PEDIDO_NO_ENCONTRADO",
          "Pedido no encontrado",
        );
      }

      await client.query(
        "SELECT id_cliente FROM clientes WHERE id_cliente = $1 FOR UPDATE",
        [pedido.id_cliente],
      );

      const saldoResult = await client.query<{ saldo_pendiente: string }>(
        `SELECT GREATEST(
           p.importe - COALESCE(SUM(pg.importe), 0),
           0
         )::text AS saldo_pendiente
         FROM pedidos p
         LEFT JOIN pagos pg ON pg.id_pedido = p.id_pedido
         WHERE p.id_pedido = $1
         GROUP BY p.importe`,
        [id_pedido],
      );
      const saldoPendiente = saldoResult.rows[0].saldo_pendiente;

      const validacionResult = await client.query<{
        importe_valido: boolean;
        precision_valida: boolean;
        no_supera_saldo: boolean;
      }>(
        `SELECT
           $1::numeric > 0 AS importe_valido,
           $1::numeric = ROUND($1::numeric, 1) AS precision_valida,
           $1::numeric <= $2::numeric AS no_supera_saldo`,
        [pago.importe, saldoPendiente],
      );
      const validacion = validacionResult.rows[0];

      if (!validacion.importe_valido || !validacion.precision_valida) {
        throw new PagoRepositoryError(
          "IMPORTE_INVALIDO",
          "El importe debe ser positivo y tener como máximo un decimal",
        );
      }
      if (!validacion.no_supera_saldo) {
        throw new PagoRepositoryError(
          "SALDO_INSUFICIENTE",
          "El importe supera el saldo pendiente del pedido",
        );
      }

      const numeroResult = await client.query<{ numero_pago: number }>(
        `SELECT COALESCE(MAX(numero_pago), 0) + 1 AS numero_pago
         FROM pagos
         WHERE id_pedido = $1`,
        [id_pedido],
      );

      const pagoResult = await client.query<PagoRow>(
        `INSERT INTO pagos
          (id_pedido, numero_pago, importe, metodo_pago, id_usuario)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          id_pedido,
          numeroResult.rows[0].numero_pago,
          pago.importe,
          pago.metodo_pago,
          usuario.id_usuario,
        ],
      );
      const pagoCreado = toPago(pagoResult.rows[0]);

      await client.query(
        `UPDATE pedidos p
         SET saldo = GREATEST(
           p.importe - COALESCE(
             (SELECT SUM(pg.importe) FROM pagos pg WHERE pg.id_pedido = p.id_pedido),
             0
           ),
           0
         )
         WHERE p.id_pedido = $1`,
        [id_pedido],
      );

      await client.query(
        `UPDATE clientes c
         SET saldo = COALESCE((
               SELECT SUM(GREATEST(p.importe - COALESCE(pg.total_pagado, 0), 0))
               FROM pedidos p
               LEFT JOIN (
                 SELECT id_pedido, SUM(importe) AS total_pagado
                 FROM pagos
                 GROUP BY id_pedido
               ) pg ON pg.id_pedido = p.id_pedido
               WHERE p.id_cliente = c.id_cliente
             ), 0),
             ultimo_pago = $2
         WHERE c.id_cliente = $1`,
        [pedido.id_cliente, pagoCreado.fecha],
      );

      await client.query("COMMIT");
      return pagoCreado;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async obtenerPagosPorPedido(id_pedido: number): Promise<Pago[] | null> {
    const pedidoResult = await myPool.query(
      "SELECT 1 FROM pedidos WHERE id_pedido = $1",
      [id_pedido],
    );
    if (pedidoResult.rows.length === 0) {
      return null;
    }

    const resultado = await myPool.query<PagoRow>(
      `SELECT * FROM pagos
       WHERE id_pedido = $1
       ORDER BY numero_pago`,
      [id_pedido],
    );
    return resultado.rows.map(toPago);
  }

  async calcularSaldoPendiente(id_pedido: number): Promise<number | null> {
    const resultado = await myPool.query<{ saldo_pendiente: string }>(
      `SELECT GREATEST(
         p.importe - COALESCE(SUM(pg.importe), 0),
         0
       )::text AS saldo_pendiente
       FROM pedidos p
       LEFT JOIN pagos pg ON pg.id_pedido = p.id_pedido
       WHERE p.id_pedido = $1
       GROUP BY p.importe`,
      [id_pedido],
    );
    const saldo = resultado.rows[0]?.saldo_pendiente;
    return saldo === undefined ? null : Number(saldo);
  }

  async consultarDeudores(filtro: FiltroDeuda = {}): Promise<Deudor[]> {
    if (
      filtro.fecha_desde &&
      filtro.fecha_hasta &&
      new Date(filtro.fecha_desde) > new Date(filtro.fecha_hasta)
    ) {
      throw new PagoRepositoryError(
        "FILTRO_INVALIDO",
        "fecha_desde no puede ser posterior a fecha_hasta",
      );
    }

    const resultado = await myPool.query<DeudorRow>(
      `SELECT
         p.id_pedido,
         p.id_cliente,
         u.nombre,
         p.importe,
         GREATEST(p.importe - COALESCE(pg.total_pagado, 0), 0) AS saldo,
         p.fecha_creacion,
         p.fecha_entrega,
         p.fecha_entregado
       FROM pedidos p
       JOIN clientes c ON c.id_cliente = p.id_cliente
       JOIN usuarios u ON u.id_usuario = c.id_cliente
       LEFT JOIN (
         SELECT id_pedido, SUM(importe) AS total_pagado
         FROM pagos
         GROUP BY id_pedido
       ) pg ON pg.id_pedido = p.id_pedido
       WHERE GREATEST(p.importe - COALESCE(pg.total_pagado, 0), 0) > 0
         AND ($1::integer IS NULL OR p.id_cliente = $1)
         AND ($2::timestamp IS NULL OR p.fecha_creacion >= $2)
         AND ($3::timestamp IS NULL OR p.fecha_creacion <= $3)
       ORDER BY p.fecha_creacion, p.id_pedido`,
      [
        filtro.id_cliente ?? null,
        filtro.fecha_desde ?? null,
        filtro.fecha_hasta ?? null,
      ],
    );
    return resultado.rows.map(toDeudor);
  }
}

export const pagosRepository = new PagosRepository();
