import Type, { type Static } from "typebox";

export const ProduccionPedidoProductoSchema = Type.Object({
  id_pedido: Type.Integer(),
  id_cliente: Type.Integer(),
  nombre_cliente: Type.String(),
  id_producto: Type.Integer(),
  nombre_producto: Type.String(),
  cantidad: Type.Integer(),
  envasado: Type.Boolean(),
});

export type ProduccionPedidoProducto = Static<
  typeof ProduccionPedidoProductoSchema
>;
