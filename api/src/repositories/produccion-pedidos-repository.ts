import { myPool } from "../db/database.ts";
import type { ProduccionPedidoProducto } from "../models/produccion-pedido-model.ts";
import type { ProduccionProducto } from "../models/produccion-pedido-model.ts";
import type { Producto } from "../models/producto-model.ts";

function errorHttp(status: number, mensaje: string) {
  const error: any = new Error(mensaje);
  error.status = status;
  return error;
}

class ProduccionPedidosRepository {
  async getProductosDisponibles(id_produccion: number): Promise<Producto[]> {
    const resultado = await myPool.query<Producto>(
      `SELECT p.*
         FROM produccion_productos pp
         JOIN productos p ON p.id_producto = pp.id_producto
        WHERE pp.id_produccion = $1
          AND p.activo
        ORDER BY p.nombre`,
      [id_produccion],
    );

    return resultado.rows;
  }

  async getProduccionProductos(
    id_produccion: number,
  ): Promise<ProduccionProducto[]> {
    const resultado = await myPool.query<ProduccionProducto>(
      `SELECT
         p.id_producto,
         p.nombre,
         COALESCE(SUM(pp.cantidad), 0)::int AS cantidad,
         p.activo,
         (prp.fecha_elaborado IS NOT NULL) AS elaborado
       FROM produccion_productos prp
       JOIN productos p ON p.id_producto = prp.id_producto
       LEFT JOIN pedido_productos pp
         ON pp.id_produccion = prp.id_produccion
        AND pp.id_producto = prp.id_producto
       WHERE prp.id_produccion = $1
       GROUP BY p.id_producto, p.nombre, p.activo, prp.fecha_elaborado
       ORDER BY p.nombre`,
      [id_produccion],
    );
    return resultado.rows;
  }

  async getPedidosProductos(
    id_produccion: number,
  ): Promise<ProduccionPedidoProducto[]> {
    const resultado = await myPool.query<ProduccionPedidoProducto>(
      `SELECT
         ped.id_pedido,
         ped.id_cliente,
         u.nombre AS nombre_cliente,
         p.id_producto,
         p.nombre AS nombre_producto,
         pp.cantidad,
         pp.envasado,
         (prp.fecha_elaborado IS NOT NULL) AS elaborado
       FROM pedidos ped
       JOIN clientes c ON c.id_cliente = ped.id_cliente
       JOIN usuarios u ON u.id_usuario = c.id_cliente
       JOIN pedido_productos pp ON pp.id_pedido = ped.id_pedido
       JOIN productos p ON p.id_producto = pp.id_producto
       JOIN produccion_productos prp
         ON prp.id_produccion = pp.id_produccion
         AND prp.id_producto = pp.id_producto
       WHERE ped.id_produccion = $1
       ORDER BY ped.id_pedido, p.nombre`,
      [id_produccion],
    );

    return resultado.rows;
  }

  async marcarElaborado(
    id_produccion: number,
    id_producto: number,
  ): Promise<boolean> {
    const produccion = await myPool.query<{ abierta: boolean }>(
      "SELECT abierta FROM produccion WHERE id_produccion = $1",
      [id_produccion],
    );
    if (produccion.rows.length === 0) return false;
    if (produccion.rows[0].abierta) {
      const error: any = new Error(
        "No se puede marcar elaborado antes de iniciar la producción",
      );
      error.status = 409;
      throw error;
    }

    const asociacion = await myPool.query(
      `UPDATE produccion_productos
          SET fecha_elaborado = COALESCE(fecha_elaborado, CURRENT_TIMESTAMP)
        WHERE id_produccion = $1
          AND id_producto = $2`,
      [id_produccion, id_producto],
    );
    return asociacion.rowCount !== null && asociacion.rowCount > 0;
  }

  async marcarEnvasado(
    id_produccion: number,
    id_pedido: number,
    id_producto: number,
    envasado: boolean,
  ): Promise<boolean> {
    const produccion = await myPool.query<{ abierta: boolean; elaborado: boolean }>(
      "SELECT abierta, elaborado FROM produccion WHERE id_produccion = $1",
      [id_produccion],
    );
    if (produccion.rows.length === 0) {
      throw errorHttp(404, "No se encontró la producción");
    }
    if (produccion.rows[0].abierta) {
      throw errorHttp(
        409,
        "No se puede envasar antes de iniciar la producción",
      );
    }
    if (envasado && !produccion.rows[0].elaborado) {
      throw errorHttp(
        409,
        "No se puede envasar hasta que todos los productos de la producción estén elaborados",
      );
    }

    const pedido = await myPool.query<{ estado: string }>(
      `SELECT estado
         FROM pedidos
        WHERE id_pedido = $1 AND id_produccion = $2`,
      [id_pedido, id_produccion],
    );
    if (pedido.rows.length === 0) {
      throw errorHttp(404, "No se encontró el pedido en la producción");
    }
    if (
      (envasado &&
        !["ELABORACION", "CANCELADO"].includes(pedido.rows[0].estado)) ||
      (!envasado &&
        !["ELABORACION", "LISTO", "CANCELADO"].includes(pedido.rows[0].estado))
    ) {
      throw errorHttp(
        409,
        "No se puede modificar el envasado en el estado actual del pedido",
      );
    }

    if (envasado) {
      const elaborado = await myPool.query<{ fecha_elaborado: Date | null }>(
        `SELECT fecha_elaborado
           FROM produccion_productos
          WHERE id_produccion = $1 AND id_producto = $2`,
        [id_produccion, id_producto],
      );
      if (!elaborado.rows[0]?.fecha_elaborado) {
        throw errorHttp(
          409,
          "No se puede marcar como envasado un producto que todavía no fue elaborado",
        );
      }
    }

    const actualizado = await myPool.query(
      `UPDATE pedido_productos pp
          SET envasado = $4
         FROM pedidos ped
        WHERE pp.id_pedido = $1
          AND pp.id_producto = $2
          AND pp.id_produccion = $3
          AND ped.id_pedido = pp.id_pedido
          AND ped.id_produccion = pp.id_produccion`,
      [id_pedido, id_producto, id_produccion, envasado],
    );
    if (!actualizado.rowCount) return false;

    if (!envasado) {
      await myPool.query(
        "UPDATE pedidos SET estado = 'ELABORACION' WHERE id_pedido = $1 AND estado = 'LISTO'",
        [id_pedido],
      );
    }
    return true;
  }
}

export const produccionPedidosRepository = new ProduccionPedidosRepository();
