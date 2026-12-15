import type { Routes } from '@angular/router';
import { verificarRol } from '../guards/rol.guard';

export const pagosRoutes: Routes = [
  {
    path: ':id_pedido',
    title: 'Pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadComponent: () =>
      import('../pages/pagos/pagos-listar/pagos-listar.page').then((m) => m.PagosListarPage),
  },
  {
    path: ':id_pedido/crear',
    title: 'Pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadComponent: () =>
      import('../pages/pagos/pagos-crear/pagos-crear.page').then((m) => m.PagosCrearPage),
  },
  {
    path: ':id_pedido/:numero_pago/editar',
    title: 'Pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadComponent: () =>
      import('../pages/pagos/pagos-editar/pagos-editar.page').then((m) => m.PagosEditarPage),
  },
  {
    path: ':id_pedido/:numero_pago',
    title: 'Pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadComponent: () =>
      import('../pages/pagos/pagos-ver/pagos-ver.page').then((m) => m.PagosVerPage),
  },
];