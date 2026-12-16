export interface ProduccionPedidoProducto {
  id_pedido: number;
  id_cliente: number;
  nombre_cliente: string;
  id_producto: number;
  nombre_producto: string;
  cantidad: number;

  pronto: boolean;

  envasado: boolean;
  elaborado: boolean;
}

export interface ProduccionProducto {
  id_producto: number;
  nombre: string;
  cantidad: number;
  activo: boolean;
  elaborado: boolean;
}
