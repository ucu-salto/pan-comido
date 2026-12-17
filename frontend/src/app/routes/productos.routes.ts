import type { Routes } from '@angular/router';

export const productosRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/productos/productos-listar/productos-listar.page').then((m) => m.ProductosPage),
  },
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/productos/productos-crear/productos-crear.page').then((m) => m.ProductosCrearPage),
  },
  
  {
    path: ':id_producto/editar',
    loadComponent: () =>
      import('../pages/productos/productos-editar/productos-editar.page').then((m) => m.ProductosEditarPage),
  },
  {

    path: ':id_producto/ingredientes',
    loadComponent: () =>
      import('../pages/producciones/produccion-ingredientes/produccion-ingredientes.page').then(
        (m) => m.ProductoIngredientesPage,
      ),
  },
  
  {
    path: ':id_producto',
    loadComponent: () =>
      import('../pages/productos/productos-ver/productos-ver.page').then((m) => m.ProductosVerPage),
  },
];
