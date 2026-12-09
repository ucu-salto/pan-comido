// Aca se reemplaza las interfaces actuales por schemas TypeBox. Se exportan con los mismos nombres de siempre (`Pedido`, `PedidoInput`, `PedidoProducto`)

import Type from "typebox";

export const PedidoProducto = Type.Object({
  id_producto: Type.Integer(),
  cantidad: Type.Integer(),
  peso_unitario: Type.Integer(),
  precio_unitario: Type.Number(),
  importe: Type.Number(),
});
export type PedidoProducto = Type.Static<typeof PedidoProducto>;

export const Pedido = Type.Object({
  id_pedido: Type.Integer(),
  id_cliente: Type.Integer(),
  id_produccion: Type.Integer(),
  importe: Type.Number(),
  saldo: Type.Number(),
  fecha_creacion: Type.String(),
  fecha_entrega: Type.String(),
  fecha_entregado: Type.Union([Type.Null(), Type.String()]),
  // INGRESADO, ELABORACION, LISTO, ENTREGADO o CANCELADO. Lo cambian los triggers de la base.
  estado: Type.String(),
  productos: Type.Array(PedidoProducto),
});
export type Pedido =Type.Static<typeof Pedido>;

export const PedidoInput = Type.Object({
  id_cliente: Type.Integer(),
  // id_produccion: Type.Integer(),
  // Ahora es opcional: un trigger de la base la asigna segun fecha_entrega.
  id_produccion: Type.Optional(Type.Integer()),
  fecha_entrega: Type.String({ minLength: 1 }),
  productos: Type.Array(
    Type.Object({
      id_producto: Type.Integer(),
      cantidad: Type.Integer({ minimum: 1 }),
    }),
    { minItems: 1 },
  ),
});
export type PedidoInput = Type.Static<typeof PedidoInput>;

// Lo que ve el cliente en "Mis pedidos". `modificable` es true si todavia puede editar o cancelar (estado INGRESADO).
export const PedidoCliente = Type.Object({
  ...Pedido.properties,
  modificable: Type.Boolean(),
});
export type PedidoCliente = Type.Static<typeof PedidoCliente>;

// El cliente solo puede cambiar la fecha de entrega y los productos. El id_cliente sale del token.
export const PedidoClienteInput = Type.Object({
  fecha_entrega: PedidoInput.properties.fecha_entrega,
  productos: PedidoInput.properties.productos,
});
export type PedidoClienteInput = Type.Static<typeof PedidoClienteInput>;

export const PedidoParams = Type.Object({
  id_pedido: Type.Integer(),
});

//IMPLEMENTACION DE agustin anterior
// export interface PedidoProducto {
//   id_pedido: number
//   id_producto: number
//   cantidad: number
//   peso_unitario: number
//   precio_unitario: number
//   importe: number
// }

// export interface Pedido {
//   id_pedido: number
//   id_cliente: number
//   id_produccion: number
//   importe: number
//   saldo: number
//   fecha_creacion: Date
//   fecha_entrega: Date
//   fecha_entregado: Date | null
//   productos: PedidoProducto[]
// }

// export interface PedidoInput {
//   id_cliente: number
//   id_produccion: number
//   fecha_entrega: string
//   productos: {
//     id_producto: number
//     cantidad: number
//   }[]
// }
