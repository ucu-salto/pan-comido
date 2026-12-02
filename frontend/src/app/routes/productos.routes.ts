import type { Routes } from '@angular/router';

export const productosRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/productos/productos.page').then((m) => m.ProductosPage),
  },
];