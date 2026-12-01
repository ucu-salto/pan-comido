export interface PedidoProducto {
  id_pedido: number
  id_producto: number
  cantidad: number
  peso_unitario: number
  precio_unitario: number
  importe: number
}

export interface Pedido {
  id_pedido: number
  id_cliente: number
  id_produccion: number
  importe: number
  saldo: number
  fecha_creacion: Date
  fecha_entrega: Date
  fecha_entregado: Date | null
  productos: PedidoProducto[]
}

export interface PedidoInput {
  id_cliente: number
  id_produccion: number
  fecha_entrega: string
  productos: {
    id_producto: number
    cantidad: number
  }[]
}
