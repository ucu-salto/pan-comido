import { randomBytes } from "node:crypto";
import { myPool } from "../src/db/database.ts";
import type { Pedido, PedidoInput } from "../src/models/pedido-model.ts";
import { clientesRepository } from "../src/repositories/cliente-repo.ts";
import { pagosRepository } from "../src/repositories/pagos-repository.ts";
import { pedidosRepository } from "../src/repositories/pedidos-repository.ts";
import { productosRepository } from "../src/repositories/productos-repository.ts";
import { usuariosRepository } from "../src/repositories/usuarios-repo.ts";

export const ID_INEXISTENTE = 999999999;

export type DatosDePrueba = {
  id_cliente: number;
  id_produccion: number;
  id_producto1: number;
  id_producto2: number;
  fecha_produccion: string; // el trigger asigna la produccion segun esta fecha
  pedidos: number[];
  limpiar: () => Promise<void>;
};

export async function prepararDatos(): Promise<DatosDePrueba> {
  const aleatorio: string = randomBytes(10).toString("hex");
  const telefono: string = randomBytes(4).readUInt32BE(0).toString();

  const cliente = await clientesRepository.create({
    username: aleatorio,
    nombre: aleatorio,
    email: aleatorio + "@test.com",
    telefono: telefono,
  });
  const producto1 = await productosRepository.create({
    nombre: "Producto 1 " + aleatorio,
    descripcion: null,
    peso_masa_pronta: 1000,
    peso_unitario: 100,
    precio_unitario: 10,
    cantidad_por_lata: 20,
  });
  const producto2 = await productosRepository.create({
    nombre: "Producto 2 " + aleatorio,
    descripcion: null,
    peso_masa_pronta: 1000,
    peso_unitario: 100,
    precio_unitario: 20,
    cantidad_por_lata: 20,
  });

  let produccion = await myPool.query<{ id_produccion: number; fecha: string }>(
    `SELECT id_produccion, fecha::text AS fecha
     FROM produccion
     WHERE fecha = CURRENT_DATE AND abierta
     ORDER BY id_produccion
     LIMIT 1`,
  );
  if (!produccion.rows[0]) {
    // Si otro test cerró/inició la de hoy, la reabrimos para no romper el resto.
    const reabierta = await myPool.query<{ id_produccion: number; fecha: string }>(
      `UPDATE produccion
       SET fecha_inicio = NULL, fecha_fin = NULL
       WHERE id_produccion = (
         SELECT id_produccion
         FROM produccion
         WHERE fecha = CURRENT_DATE
         ORDER BY id_produccion
         LIMIT 1
       )
       RETURNING id_produccion, fecha::text AS fecha`,
    );
    produccion = reabierta;
  }
  if (!produccion.rows[0]) {
    // Si no existe ninguna producción para hoy, creamos una.
    const creada = await myPool.query<{ id_produccion: number; fecha: string }>(
      `INSERT INTO produccion (fecha)
       VALUES (CURRENT_DATE)
       RETURNING id_produccion, fecha::text AS fecha`,
    );
    produccion = creada;
  }

  const fecha_produccion = produccion.rows[0].fecha;
  const id_produccion = produccion.rows[0].id_produccion;
  await myPool.query(
    `INSERT INTO produccion_productos (id_produccion, id_producto)
     VALUES ($1, $2), ($1, $3)
     ON CONFLICT DO NOTHING`,
    [id_produccion, producto1.id_producto, producto2.id_producto],
  );

  const datos: DatosDePrueba = {
    id_cliente: cliente.id_cliente,
    id_produccion,
    id_producto1: producto1.id_producto,
    id_producto2: producto2.id_producto,
    fecha_produccion: fecha_produccion,
    pedidos: [],
    limpiar: async () => {
      for (const id_pedido of datos.pedidos) {
        // delete solo borra pedidos INGRESADO, asi que se deja asi antes de borrar
        await myPool.query(
          "UPDATE pedidos SET estado = 'INGRESADO' WHERE id_pedido = $1",
          [id_pedido],
        );
        await pagosRepository.delete(id_pedido, 1);
        await pedidosRepository.delete(id_pedido);
      }
      await productosRepository.delete(producto1.id_producto);
      await productosRepository.delete(producto2.id_producto);
      await myPool.query("DELETE FROM clientes WHERE id_cliente = $1", [
        cliente.id_cliente,
      ]);
      await usuariosRepository.delete(cliente.id_cliente);
    },
  };
  return datos;
}

// Pedido de 3 x producto1 (10) + 2 x producto2 (20) = importe 70
export function inputPedido(datos: DatosDePrueba): PedidoInput {
  return {
    id_cliente: datos.id_cliente,
    id_produccion: datos.id_produccion,
    // fecha_entrega: "2031-01-01T10:00:00",
    // Tiene que caer en la fecha de la produccion, si no el trigger da error
    fecha_entrega: datos.fecha_produccion + "T10:00:00",
    productos: [
      { id_producto: datos.id_producto1, cantidad: 3 },
      { id_producto: datos.id_producto2, cantidad: 2 },
    ],
  };
}

// Deja un pedido en el estado que pide el test, sin pasar por los triggers de produccion
export async function ponerEstado(
  id_pedido: number,
  estado: string,
): Promise<void> {
  await myPool.query(
    "UPDATE pedidos SET estado = $2::estado_pedido WHERE id_pedido = $1",
    [id_pedido, estado],
  );
}

export async function crearPedidoDePrueba(
  datos: DatosDePrueba,
): Promise<Pedido> {
  const pedido = await pedidosRepository.create(inputPedido(datos));
  datos.pedidos.push(pedido.id_pedido);
  return pedido;
}
