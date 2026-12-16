export interface Pedido {
  id_pedido: number;
  id_cliente: number;
  id_produccion: number;
  importe: number;
  saldo: number;
  fecha_creacion: string;
  fecha_entrega: string;
  fecha_entregado: string | null;
  productos: PedidoProducto[];
  estado: 'INGRESADO' | 'ELABORACION' | 'LISTO' | 'ENTREGADO' | 'CANCELADO';
  notas: string | null;
}

export interface PedidoProducto {
  id_producto: number;
  cantidad: number;
  peso_unitario: number;
  precio_unitario: number;
  importe: number;
  envasado: boolean;
  elaborado: boolean;
}

export interface PedidoInput {
  id_cliente: number;
  fecha_entrega: string;
  notas?: string | null;
  productos: {
    id_producto: number;
    cantidad: number;
  }[];
}
