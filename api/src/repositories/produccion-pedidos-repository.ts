import { myPool } from "../db/database.ts";
import type { ProduccionPedidoProducto } from "../models/produccion-pedido-model.ts";
import type { Producto } from "../models/producto-model.ts";

class ProduccionPedidosRepository {
  async getProductosDisponibles(
    id_produccion: number,
  ): Promise<Producto[]> {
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
         pp.envasado
       FROM pedidos ped
       JOIN clientes c ON c.id_cliente = ped.id_cliente
       JOIN usuarios u ON u.id_usuario = c.id_cliente
       JOIN pedido_productos pp ON pp.id_pedido = ped.id_pedido
       JOIN productos p ON p.id_producto = pp.id_producto
       WHERE ped.id_produccion = $1
         AND ped.estado <> 'CANCELADO'
       ORDER BY ped.id_pedido, p.nombre`,
      [id_produccion],
    );

    return resultado.rows;
  }
}

export const produccionPedidosRepository = new ProduccionPedidosRepository();
