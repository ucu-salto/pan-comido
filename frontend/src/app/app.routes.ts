import type { Routes } from '@angular/router';

import { verificarRol } from './guards/rol.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION', 'CLIENTE'])],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'admin/productos',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/productos.routes').then((m) => m.productosRoutes),
  },
  {
    path: 'admin/usuarios',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/usuarios.routes').then((m) => m.usuariosRoutes),
  },
  {
    path: 'admin/ingredientes',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/ingredientes.routes').then((m) => m.ingredientesRoutes),
  },
  {
    path: 'admin/clientes',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/clientes.routes').then((m) => m.clientesRoutes),
  },
  {
    path: 'admin/producciones',
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    loadChildren: () => import('./routes/producciones.routes').then((m) => m.produccionesRoutes),
  },
  {
    path: 'admin/pedidos',
    // Cada página de pedidos tiene sus roles en pedidos.routes.ts
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'CLIENTE'])],
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
  {
    path: 'admin/pagos',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
  {
    path: 'admin/deudores',
    canActivate: [verificarRol(['ADMIN'])],
    loadComponent: () =>
      import('./pages/deudores/deudores-listar/deudores-listar.page').then((m) => m.DeudoresListarPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos',
    canActivate: [verificarRol(['ADMIN', 'CLIENTE'])],
    loadComponent: () => import('./pages/mis-pedidos/mis-pedidos.page').then((m) => m.MisPedidosPage),
  },
  {
    path: 'mis-datos',
    canActivate: [verificarRol(['CLIENTE'])],
    loadComponent: () => import('./pages/mis-datos/mis-datos.page').then((m) => m.MisDatosPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'not-found',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
