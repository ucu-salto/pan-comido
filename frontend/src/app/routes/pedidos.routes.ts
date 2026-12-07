import type { Routes } from '@angular/router';

export const pedidosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/pedidos/pedidos-listar/pedidos.page').then((m) => m.PedidosPage),
  },
  {
    path: 'futuros',
    loadComponent: () =>
      import('../pages/pedidos/pedidos-futuros/pedidos-futuros.page').then((m) => m.PedidosFuturosPage),
  },
  // {
  //   path: ':id_pedido/editar',
  //   loadComponent: () => import('../pages/pedidos/pedidos-editar/pedidos-editar.page').then((m) => m.PedidosEditarPage),
  // },
  {
    path: 'crear',
    loadComponent: () => import('../pages/pedidos/pedidos-crear/pedidos-crear.page').then((m) => m.PedidosCrearPage),
  },
];
