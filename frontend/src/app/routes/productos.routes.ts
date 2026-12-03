import type { Routes } from '@angular/router';

export const productosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/productos/productos-listar/productos-listar.page').then((m) => m.ProductosPage),
  },
];
