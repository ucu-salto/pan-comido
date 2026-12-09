import type { Routes } from '@angular/router';

export const pedidosRoutes: Routes = [
  {
    title: 'Pedidos',
    path: '',
    loadComponent: () => import('../pages/pedidos/pedidos-listar/pedidos.page').then((m) => m.PedidosPage),
  },
  {
    title: 'Editar pedido',
    path: ':id_pedido/editar',
    loadComponent: () => import('../pages/pedidos/pedidos-editar/pedidos-editar.page').then((m) => m.PedidosEditarPage),
  },
  {
    title: 'Crear pedido',
    path: 'crear',
    loadComponent: () => import('../pages/pedidos/pedidos-crear/pedidos-crear.page').then((m) => m.PedidosCrearPage),
  },
  {
    title: 'Detalle del pedido',
    path: 'producciones/:id_produccion/pedidos/:id_pedido',
    loadComponent: () =>
      import('../pages/pedidos/pedidos-detalle/pedidos-detalle.page').then((m) => m.PedidosDetallePage),
  },
];
