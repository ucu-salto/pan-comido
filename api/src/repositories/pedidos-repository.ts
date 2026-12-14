// Qué hace cada Bloque:
// - `errorHttp`: crea un error con un código HTTP, para que la ruta sepa qué responder.
// - `armarPedido`: arma el objeto `Pedido` desde las filas de Postgres. Convierte los `NUMERIC` (que `pg` devuelve como texto) a número y las fechas a texto ISO. Sin esto la respuesta fallaría o el front recibiría importes como texto.
// - `insertarLineas`: para cada producto lee su precio y peso actuales y los copia a `pedido_productos` (así el precio del pedido queda fijo aunque el producto cambie). Cada linea guarda el `id_produccion` del pedido y se valida que el producto este en esa produccion. Devuelve el total del pedido. No inserta `importe` porque es columna generada.
// - `getAll`: dos consultas (pedidos y todas sus líneas), no una consulta por pedido.
// - `create`, `update`, `delete`: usan transacción (`BEGIN`, `COMMIT`, `ROLLBACK`) porque tocan dos tablas. Si algo falla a mitad, no queda un pedido a medias.
// - `update` reemplaza todas las líneas: borra las anteriores y reinserta las nuevas.
// - `delete` se niega si el pedido tiene pagos (hay una FK), y respeta RNF-02: un pedido con pagos no debe desaparecer.

import type { PoolClient } from "pg";
import { myPool } from "../db/database.ts";
// import type { Pedido, PedidoInput } from "../models/pedido-model.ts";
import type {
  Pedido,
  PedidoInput,
  PedidoFiltros,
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
    notas: fila.notas,
    productos: lineas.map((l) => ({
      id_producto: l.id_producto,
      cantidad: l.cantidad,
      peso_unitario: l.peso_unitario,
      precio_unitario: Number(l.precio_unitario),
      importe: Number(l.importe),
      pronto: l.pronto,
    })),
  };
}

async function insertarLineas(
  client: PoolClient,
  id_pedido: number,
  productos: PedidoInput["productos"],
): Promise<number> {
  // Las lineas van a la misma produccion que el pedido (la asigna el trigger
  // segun fecha_entrega). Se lee despues del INSERT/UPDATE del pedido.
  const pedido = await client.query(
    "SELECT id_produccion FROM pedidos WHERE id_pedido = $1",
    [id_pedido],
  );
  const id_produccion: number | null = pedido.rows[0]?.id_produccion ?? null;
  if (id_produccion === null) {
    throw errorHttp(400, "El pedido no tiene una produccion asignada");
  }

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
    // El producto tiene que estar en la produccion (produccion_productos),
    // si no la FK de pedido_productos falla con un error poco claro.
    const enProduccion = await client.query(
      "SELECT 1 FROM produccion_productos WHERE id_produccion = $1 AND id_producto = $2",
      [id_produccion, item.id_producto],
    );
    if (enProduccion.rows.length === 0) {
      throw errorHttp(
        400,
        "El producto " +
          item.id_producto +
          " no esta en la produccion " +
          id_produccion,
      );
    }
    await client.query(
      "INSERT INTO pedido_productos (id_pedido, id_produccion, id_producto, cantidad, peso_unitario, precio_unitario) VALUES ($1, $2, $3, $4, $5, $6)",
      [
        id_pedido,
        id_produccion,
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
  // async getAll(): Promise<Pedido[]> {
  async getAll(filtros: PedidoFiltros = {}): Promise<Pedido[]> {
    // Cada filtro que viene agrega una condicion al WHERE
    const condiciones: string[] = [];
    const valores: any[] = [];
    if (filtros.estado) {
      valores.push(filtros.estado);
      condiciones.push("estado = $" + valores.length);
    }
    if (filtros.fecha) {
      valores.push(filtros.fecha);
      condiciones.push("fecha_entrega::date = $" + valores.length);
    }
    if (filtros.id_cliente) {
      valores.push(filtros.id_cliente);
      condiciones.push("id_cliente = $" + valores.length);
    }
    if (filtros.id_produccion) {
      valores.push(filtros.id_produccion);
      condiciones.push("id_produccion = $" + valores.length);
    }
    const donde =
      condiciones.length > 0 ? " WHERE " + condiciones.join(" AND ") : "";
    const pedidos = await myPool.query(
      "SELECT * FROM pedidos" + donde + " ORDER BY fecha_entrega, id_pedido",
      valores,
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

  async getByIdCliente(id_cliente: number): Promise<Pedido[]> {
    const pedidos = await myPool.query(
      `SELECT *
       FROM pedidos
       WHERE id_cliente = $1
       AND fecha_creacion >= NOW() - INTERVAL '30 days'
       ORDER BY fecha_creacion DESC`,
      [id_cliente],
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

  async create(datos: PedidoInput): Promise<Pedido> {
    const client = await myPool.connect();
    let id_pedido: number;
    try {
      await client.query("BEGIN");
      const res = await client.query(
        "INSERT INTO pedidos (id_cliente, id_produccion, fecha_entrega, notas) VALUES ($1, $2, $3, $4) RETURNING id_pedido",
        [
          datos.id_cliente,
          datos.id_produccion,
          datos.fecha_entrega,
          datos.notas ?? null,
        ],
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
        "UPDATE pedidos SET id_cliente = $2, id_produccion = COALESCE($3, id_produccion), fecha_entrega = $4, notas = $5 WHERE id_pedido = $1",
        [
          id_pedido,
          datos.id_cliente,
          datos.id_produccion,
          datos.fecha_entrega,
          datos.notas ?? null,
        ],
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
      // Solo se elimina un pedido INGRESADO. Los demas se cancelan (PATCH estado)
      const actual = await client.query(
        "SELECT estado FROM pedidos WHERE id_pedido = $1",
        [id_pedido],
      );
      if (actual.rows.length > 0 && actual.rows[0].estado !== "INGRESADO") {
        throw errorHttp(
          409,
          "Solo se puede eliminar un pedido INGRESADO, los demas se cancelan",
        );
      }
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

  // Cambia el estado del pedido. Al pasar a ENTREGADO guarda la fecha, al salir de ENTREGADO la borra.
  // La ruta ya chequeo que el pedido existe y que el cambio esta permitido.
  // Si vuelve a ELABORACION, todos sus productos quedan como no prontos.
  async cambiarEstado(id_pedido: number, estado: string): Promise<Pedido> {
    const client = await myPool.connect();

    try {
      await client.query("BEGIN");

      await client.query(
        `UPDATE pedidos
         SET estado = $2::estado_pedido,
             fecha_entregado = CASE
               WHEN $2::estado_pedido = 'ENTREGADO' THEN now()
               ELSE NULL
             END
         WHERE id_pedido = $1`,
        [id_pedido, estado],
      );

      if (estado === "ELABORACION") {
        await client.query(
          `UPDATE pedido_productos
           SET pronto = false
           WHERE id_pedido = $1`,
          [id_pedido],
        );
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return (await pedidosRepository.getById(id_pedido))!;
  },

  // Marca o desmarca un producto del pedido como pronto. Devuelve false si el pedido no tiene ese producto.
  // Al marcar, el trigger de la base pasa el pedido a LISTO si ya estan todos prontos.
  // Al desmarcar, si el pedido estaba LISTO vuelve a ELABORACION.
  async marcarProducto(
    id_produccion: number,
    id_pedido: number,
    id_producto: number,
    pronto: boolean,
  ): Promise<boolean> {
    // Verifica que la producción exista y esté abierta
    const produccion = await myPool.query(
      `SELECT abierta
       FROM produccion
       WHERE id_produccion = $1`,
      [id_produccion],
    );

    if (produccion.rows.length === 0) {
      throw errorHttp(404, "No se encontró la producción");
    }

    if (produccion.rows[0].abierta) {
      throw errorHttp(
        409,
        "No se puede marcar el producto: la producción todavía está abierta",
      );
    }

    // Verificar que el pedido pertenezca a la producción y esté en ELABORACION
    const pedido = await myPool.query(
      `SELECT estado
     FROM pedidos
     WHERE id_pedido = $1
     AND id_produccion = $2`,
      [id_pedido, id_produccion],
    );

    if (pedido.rows.length === 0) {
      throw errorHttp(404, "No se encontró el pedido en la producción");
    }

    if (
      (pronto && pedido.rows[0].estado !== "ELABORACION") ||
      (!pronto && !["ELABORACION", "LISTO"].includes(pedido.rows[0].estado))
    ) {
      throw errorHttp(
        409,
        "No se puede modificar el producto en el estado actual del pedido",
      );
    }

    // Actualiza el producto si pertenece al pedido y a la producción
    const res = await myPool.query(
      `UPDATE pedido_productos
       SET pronto = $4
       FROM pedidos
       WHERE pedido_productos.id_pedido = $1
       AND pedido_productos.id_producto = $2
       AND pedidos.id_pedido = pedido_productos.id_pedido
       AND pedidos.id_produccion = $3`,
      [id_pedido, id_producto, id_produccion, pronto],
    );

    if (res.rowCount === 0) {
      return false;
    }

    if (!pronto) {
      await myPool.query(
        "UPDATE pedidos SET estado = 'ELABORACION' WHERE id_pedido = $1 AND estado = 'LISTO'",
        [id_pedido],
      );
    }
    return true;
  },
};
