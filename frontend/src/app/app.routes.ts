import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'admin/productos',
    loadChildren: () => import('./routes/productos.routes').then((m) => m.productosRoutes),
  },
  {
    path: 'admin/usuarios',
    loadChildren: () => import('./routes/usuarios.routes').then((m) => m.usuariosRoutes),
  },
  {
    path: 'admin/ingredientes',
    loadChildren: () => import('./routes/ingredientes.routes').then((m) => m.ingredientesRoutes),
  },
  {
    path: 'admin/clientes',
    loadChildren: () => import('./routes/clientes.routes').then((m) => m.clientesRoutes),
  },
  {
    path: 'admin/producciones',
    loadChildren: () => import('./routes/producciones.routes').then((m) => m.produccionesRoutes),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'productos-crear',
    loadComponent: () =>
      import('./pages/productos/productos-crear/productos-crear.page').then((m) => m.ProductosCrearPage),
  },
  {
    path: 'productos-editar',
    loadComponent: () =>
      import('./pages/productos/productos-editar/productos-editar.page').then((m) => m.ProductosEditarPage),
  },
  {
    path: 'admin/pedidos',
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
    {
    path: 'admin/pagos',
    loadChildren: () => 
      import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
    {
    path: 'admin/deudores',
    loadComponent: () =>
      import('./pages/deudores/deudores-listar/deudores-listar.page').then((m) => m.DeudoresListarPage),
  },
  {
  path: '**',
  loadComponent: () =>
    import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
},
];
