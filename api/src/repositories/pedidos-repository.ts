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
import type {
  Pedido,
  PedidoCliente,
  PedidoClienteInput,
  PedidoInput,
} from "../models/pedido-model.ts";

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

// Un pedido solo se puede tocar mientras esta INGRESADO (la produccion todavia no empezo).
function esModificable(estado: string): boolean {
  return estado === "INGRESADO";
}

// Bloquea el pedido del cliente. Si no existe o es de otro cliente da 404 (no revela que existe).
// El FOR UPDATE hace que si la produccion arranca en ese momento, uno espere al otro.
async function bloquearPedidoDelCliente(
  client: PoolClient,
  id_pedido: number,
  id_cliente: number,
): Promise<void> {
  const res = await client.query(
    "SELECT estado FROM pedidos WHERE id_pedido = $1 AND id_cliente = $2 FOR UPDATE",
    [id_pedido, id_cliente],
  );
  if (res.rows.length === 0) {
    throw errorHttp(404, "Pedido no encontrado");
  }
  if (!esModificable(res.rows[0].estado)) {
    throw errorHttp(
      409,
      "El pedido esta en estado " +
        res.rows[0].estado +
        " y ya no se puede modificar",
    );
  }
}

export const pedidosRepository = {
  // Pedidos de los ultimos 30 dias de un cliente, el mas nuevo primero.
  async getDelCliente(id_cliente: number): Promise<PedidoCliente[]> {
    const pedidos = await myPool.query(
      "SELECT * FROM pedidos WHERE id_cliente = $1 AND fecha_creacion >= CURRENT_TIMESTAMP - INTERVAL '30 days' ORDER BY fecha_creacion DESC, id_pedido DESC",
      [id_cliente],
    );
    const ids = pedidos.rows.map((p) => p.id_pedido);
    const lineas = await myPool.query(
      "SELECT * FROM pedido_productos WHERE id_pedido = ANY($1)",
      [ids],
    );
    return pedidos.rows.map((p) => ({
      ...armarPedido(
        p,
        lineas.rows.filter((l) => l.id_pedido === p.id_pedido),
      ),
      modificable: esModificable(p.estado),
    }));
  },

  // Edita el pedido de un cliente: cambia fecha de entrega y productos.
  // Errores: 404 si no es suyo, 409 si ya no esta INGRESADO, 400 si no hay produccion abierta ese dia.
  async updateDelCliente(
    id_pedido: number,
    id_cliente: number,
    datos: PedidoClienteInput,
  ): Promise<Pedido> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      await bloquearPedidoDelCliente(client, id_pedido, id_cliente);
      // Si cambio el dia, el pedido tiene que ir a la produccion abierta de ese dia.
      const prod = await client.query(
        "SELECT id_produccion FROM produccion WHERE fecha = $1::timestamp::date AND abierta ORDER BY id_produccion LIMIT 1",
        [datos.fecha_entrega],
      );
      if (prod.rows.length === 0) {
        throw errorHttp(400, "No hay una produccion abierta para esa fecha");
      }
      await client.query(
        "UPDATE pedidos SET fecha_entrega = $2, id_produccion = $3 WHERE id_pedido = $1",
        [id_pedido, datos.fecha_entrega, prod.rows[0].id_produccion],
      );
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
    return (await pedidosRepository.getById(id_pedido))!;
  },

  // Cancela el pedido de un cliente (estado CANCELADO). Mismos errores que updateDelCliente.
  async cancelarDelCliente(
    id_pedido: number,
    id_cliente: number,
  ): Promise<Pedido> {
    const client = await myPool.connect();
    try {
      await client.query("BEGIN");
      await bloquearPedidoDelCliente(client, id_pedido, id_cliente);
      await client.query(
        "UPDATE pedidos SET estado = 'CANCELADO' WHERE id_pedido = $1",
        [id_pedido],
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
