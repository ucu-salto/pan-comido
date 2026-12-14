import { randomBytes, randomInt } from "node:crypto";
import { myPool } from "../src/db/database.ts";
import type { Pedido, PedidoInput } from "../src/models/pedido-model.ts";
import { clientesRepository } from "../src/repositories/cliente-repo.ts";
import { pagosRepository } from "../src/repositories/pagos-repository.ts";
import { pedidosRepository } from "../src/repositories/pedidos-repository.ts";
import { produccionesRepository } from "../src/repositories/producciones-repository.ts";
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

// Fecha lejana y aleatoria para que los tests en paralelo no choquen
function fechaAleatoria(): string {
  const anio = randomInt(2100, 2999);
  const mes = randomInt(1, 12);
  const dia = randomInt(1, 28);
  return (
    anio +
    "-" +
    String(mes).padStart(2, "0") +
    "-" +
    String(dia).padStart(2, "0")
  );
}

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

  // La produccion se crea DESPUES de los productos: al crearse copia los productos
  // activos a produccion_productos, y los pedidos solo pueden usar esos productos.
  const fecha_produccion: string = fechaAleatoria();
  const produccion = await produccionesRepository.create({
    fecha: fecha_produccion,
  });

  const datos: DatosDePrueba = {
    id_cliente: cliente.id_cliente,
    id_produccion: produccion.id_produccion,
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
      await produccionesRepository.delete(produccion.id_produccion);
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
