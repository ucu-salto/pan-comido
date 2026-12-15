// Aca se reemplaza las interfaces actuales por schemas TypeBox. Se exportan con los mismos nombres de siempre (`Pedido`, `PedidoInput`, `PedidoProducto`)

import Type from "typebox";

export const PedidoProducto = Type.Object({
  id_producto: Type.Integer(),
  cantidad: Type.Integer(),
  peso_unitario: Type.Integer(),
  precio_unitario: Type.Number(),
  importe: Type.Number(),
  envasado: Type.Boolean(),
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
  notas: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  productos: Type.Array(PedidoProducto),
});
export type Pedido = Type.Static<typeof Pedido>;

export const PedidoInput = Type.Object({
  id_cliente: Type.Integer(),
  // Opcional: un trigger de la base la asigna segun fecha_entrega (la produccion abierta
  // de ese dia o, si no hay, la del dia anterior). Si viene, se ignora.
  id_produccion: Type.Optional(Type.Integer()),
  fecha_entrega: Type.String({ minLength: 1 }),
  notas: Type.Optional(Type.String()),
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
export const PedidoProductoEnvasadoInput = Type.Object({
  envasado: Type.Boolean(),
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
