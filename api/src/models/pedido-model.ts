// Aca se reemplaza las interfaces actuales por schemas TypeBox. Se exportan con los mismos nombres de siempre (`Pedido`, `PedidoInput`, `PedidoProducto`)

import Type from "typebox";

export const PedidoProducto = Type.Object({
  id_producto: Type.Integer(),
  cantidad: Type.Integer(),
  peso_unitario: Type.Integer(),
  precio_unitario: Type.Number(),
  importe: Type.Number(),
  pronto: Type.Boolean(),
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
export type Pedido = Type.Static<typeof Pedido>;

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

export const PedidoParams = Type.Object({
  id_pedido: Type.Integer(),
});

// Estados que se pueden pedir a mano. INGRESADO no esta: el pedido nace asi.
export const EstadoPedido = Type.Union([
  Type.Literal("ELABORACION"),
  Type.Literal("LISTO"),
  Type.Literal("ENTREGADO"),
  Type.Literal("CANCELADO"),
]);

// PATCH /pedidos/:id_pedido/estado
export const PedidoEstadoInput = Type.Object({
  estado: EstadoPedido,
});

// PATCH /pedidos/:id_pedido/productos/:id_producto
export const PedidoProductoParams = Type.Object({
  id_pedido: Type.Integer(),
  id_producto: Type.Integer(),
});
export const PedidoProductoProntoInput = Type.Object({
  pronto: Type.Boolean(),
});

// GET /pedidos?estado=&fecha=&id_cliente=   (los tres son opcionales)
export const PedidoFiltros = Type.Object({
  // Aca si se puede filtrar por INGRESADO
  estado: Type.Optional(Type.Union([Type.Literal("INGRESADO"), EstadoPedido])),
  fecha: Type.Optional(Type.String({ format: "date" })),
  id_cliente: Type.Optional(Type.Integer()),
  id_produccion: Type.Optional(Type.Integer()),
});
export type PedidoFiltros = Type.Static<typeof PedidoFiltros>;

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
