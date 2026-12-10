import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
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
    path: 'admin/pedidos',
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
  {
    path: 'admin/pagos',
    loadChildren: () => import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
  {
    path: 'admin/deudores',
    loadComponent: () =>
      import('./pages/deudores/deudores-listar/deudores-listar.page').then((m) => m.DeudoresListarPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos',
    loadComponent: () => import('./pages/mis-pedidos/mis-pedidos.page').then((m) => m.MisPedidosPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
