// Qué hace cada Bloque:
// - `errorHttp`: crea un error con un código HTTP, para que la ruta sepa qué responder.
// - `armarPedido`: arma el objeto `Pedido` desde las filas de Postgres. Convierte los `NUMERIC` (que `pg` devuelve como texto) a número y las fechas a texto ISO. Sin esto la respuesta fallaría o el front recibiría importes como texto.
// - `insertarLineas`: para cada producto lee su precio y peso actuales y los copia a `pedido_productos` (así el precio del pedido queda fijo aunque el producto cambie). Devuelve el total del pedido. No inserta `importe` porque es columna generada.
// - `getAll`: dos consultas (pedidos y todas sus líneas), no una consulta por pedido.
// - `create`, `update`, `delete`: usan transacción (`BEGIN`, `COMMIT`, `ROLLBACK`) porque tocan dos tablas. Si algo falla a mitad, no queda un pedido a medias.
// - `update` reemplaza todas las líneas: borra las anteriores y reinserta las nuevas.
// - `delete` se niega si el pedido tiene pagos (hay una FK), y respeta RNF-02: un pedido con pagos no debe desaparecer.

import type { PoolClient } from "pg";
import { myPool } from "../db/database.ts";
import type { Pedido, PedidoInput } from "../models/pedido-model.ts";

function errorHttp(status: number, mensaje: string) {
  const error: any = new Error(mensaje);
  error.status = status;
  return error;
}

function armarPedido(fila: any, lineas: any[]): Pedido {
  return {
    id_pedido: fila.id_pedido,
    id_cliente: fila.id_cliente,
    id_produccion: fila.id_produccion,
    importe: Number(fila.importe),
    saldo: Number(fila.saldo),
    fecha_creacion: new Date(fila.fecha_creacion).toISOString(),
    fecha_entrega: new Date(fila.fecha_entrega).toISOString(),
    fecha_entregado: fila.fecha_entregado
      ? new Date(fila.fecha_entregado).toISOString()
      : null,
    estado: fila.estado,
    productos: lineas.map((l) => ({
      id_producto: l.id_producto,
      cantidad: l.cantidad,
      peso_unitario: l.peso_unitario,
      precio_unitario: Number(l.precio_unitario),
      importe: Number(l.importe),
    })),
  };
}

async function insertarLineas(
  client: PoolClient,
  id_pedido: number,
  productos: PedidoInput["productos"],
): Promise<number> {
  let total = 0;
  for (const item of productos) {
    const res = await client.query(
      "SELECT peso_unitario, precio_unitario FROM productos WHERE id_producto = $1 AND activo",
      [item.id_producto],
    );
    if (res.rows.length === 0) {
      throw errorHttp(
        400,
        "El producto " + item.id_producto + " no existe o esta inactivo",
      );
    }
    const producto = res.rows[0];
    await client.query(
      "INSERT INTO pedido_productos (id_pedido, id_producto, cantidad, peso_unitario, precio_unitario) VALUES ($1, $2, $3, $4, $5)",
      [
        id_pedido,
        item.id_producto,
        item.cantidad,
        producto.peso_unitario,
        producto.precio_unitario,
      ],
    );
    total += item.cantidad * Number(producto.precio_unitario);
  }
  return total;
}

export const pedidosRepository = {
  async getAll(): Promise<Pedido[]> {
    const pedidos = await myPool.query(
      "SELECT * FROM pedidos ORDER BY fecha_entrega, id_pedido",
    );
    const ids = pedidos.rows.map((p) => p.id_pedido);
    const lineas = await myPool.query(
      "SELECT * FROM pedido_productos WHERE id_pedido = ANY($1)",
      [ids],
    );
    return pedidos.rows.map((p) =>
      armarPedido(
        p,
        lineas.rows.filter((l) => l.id_pedido === p.id_pedido),
      ),
    );
  },

  async getById(id_pedido: number): Promise<Pedido | null> {
    const pedido = await myPool.query(
      "SELECT * FROM pedidos WHERE id_pedido = $1",
      [id_pedido],
    );
    if (pedido.rows.length === 0) {
      return null;
    }
    const lineas = await myPool.query(
      "SELECT * FROM pedido_productos WHERE id_pedido = $1",
      [id_pedido],
    );
    return armarPedido(pedido.rows[0], lineas.rows);
  },

  async create(datos: PedidoInput): Promise<Pedido> {
    const client = await myPool.connect();
    let id_pedido: number;
    try {
      await client.query("BEGIN");
      const res = await client.query(
        "INSERT INTO pedidos (id_cliente, id_produccion, fecha_entrega) VALUES ($1, $2, $3) RETURNING id_pedido",
        [datos.id_cliente, datos.id_produccion, datos.fecha_entrega],
      );
      id_pedido = res.rows[0].id_pedido;
      const total = await insertarLineas(client, id_pedido, datos.productos);
      await client.query(
        "UPDATE pedidos SET importe = $2, saldo = $2 WHERE id_pedido = $1",
        [id_pedido, total],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return (await pedidosRepository.getById(id_pedido))!;
  },

  async update(id_pedido: number, datos: PedidoInput): Promise<Pedido | null> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(
        "UPDATE pedidos SET id_cliente = $2, id_produccion = $3, fecha_entrega = $4 WHERE id_pedido = $1",
        [id_pedido, datos.id_cliente, datos.id_produccion, datos.fecha_entrega],
      );
      if (res.rowCount === 0) {
        await client.query("ROLLBACK");
        return null;
      }
      await client.query("DELETE FROM pedido_productos WHERE id_pedido = $1", [
        id_pedido,
      ]);
      const total = await insertarLineas(client, id_pedido, datos.productos);
      await client.query(
        "UPDATE pedidos SET importe = $2, saldo = $2 WHERE id_pedido = $1",
        [id_pedido, total],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return await pedidosRepository.getById(id_pedido);
  },

  async delete(id_pedido: number): Promise<boolean> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      const pagos = await client.query(
        "SELECT 1 FROM pagos WHERE id_pedido = $1",
        [id_pedido],
      );
      if (pagos.rows.length > 0) {
        throw errorHttp(409, "El pedido tiene pagos y no se puede eliminar");
      }
      await client.query("DELETE FROM pedido_productos WHERE id_pedido = $1", [
        id_pedido,
      ]);
      const res = await client.query(
        "DELETE FROM pedidos WHERE id_pedido = $1",
        [id_pedido],
      );
      await client.query("COMMIT");
      return res.rowCount !== null && res.rowCount > 0;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};
// import type { Pedido, PedidoInput } from "../models/pedido-model.ts";

// export const pedidosRepository = {
//   async getAll(): Promise<Pedido[]> {
//     throw new Error("No implementado");
//   },

//   async getById(id_pedido: number): Promise<Pedido | undefined> {
//     throw new Error("No implementado");
//   },

//   async create(datos: PedidoInput): Promise<Pedido> {
//     throw new Error("No implementado");
//   },

//   async update(
//     id_pedido: number,
//     datos: PedidoInput,
//   ): Promise<Pedido | undefined> {
//     throw new Error("No implementado");
//   },

//   async delete(id_pedido: number): Promise<Pedido | undefined> {
//     throw new Error("No implementado");
//   },
// };
