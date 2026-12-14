import type { Routes } from '@angular/router';

import { verificarRol } from '../guards/rol.guard';

export const pedidosRoutes: Routes = [
  {
    title: 'Pedidos',
    path: '',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    loadComponent: () => import('../pages/pedidos/pedidos-listar/pedidos.page').then((m) => m.PedidosPage),
  },
  {
    title: 'Editar pedido',
    path: ':id_pedido/editar',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    loadComponent: () => import('../pages/pedidos/pedidos-editar/pedidos-editar.page').then((m) => m.PedidosEditarPage),
  },
  {
    title: 'Crear pedido',
    path: 'crear',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO', 'CLIENTE'])],
    loadComponent: () => import('../pages/pedidos/pedidos-crear/pedidos-crear.page').then((m) => m.PedidosCrearPage),
  },
  {
    title: 'Detalle del pedido',
    path: 'producciones/:id_produccion/pedidos/:id_pedido',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    loadComponent: () =>
      import('../pages/pedidos/pedidos-detalle/pedidos-detalle.page').then((m) => m.PedidosDetallePage),
  },
];
