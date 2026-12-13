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
  notas?: string | null;
}

export interface PedidoProducto {
  id_producto: number;
  id_produccion: number;
  cantidad: number;
  peso_unitario: number;
  precio_unitario: number;
  importe: number;
  pronto: boolean;
}

export interface PedidoInput {
  id_cliente: number;
  fecha_entrega: string;
  notas?: string;
  productos: {
    id_producto: number;
    cantidad: number;
  }[];
}
