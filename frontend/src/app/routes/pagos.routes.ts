import type { Routes } from '@angular/router';

export const pagosRoutes: Routes = [
    {
    path: ':id_pedido',
    loadComponent: () =>
        import('../pages/pagos/pagos-listar/pagos-listar.page').then((m) => m.PagosListarPage),
    },
    {
    path: ':id_pedido/crear',
    loadComponent: () =>
        import('../pages/pagos/pagos-crear/pagos-crear.page').then((m) => m.PagosCrearPage),
    },
];