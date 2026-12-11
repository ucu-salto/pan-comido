import type { Routes } from '@angular/router';

import { verificarRol } from './guards/rol.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION'])],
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
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    loadChildren: () => import('./routes/ingredientes.routes').then((m) => m.ingredientesRoutes),
  },
  {
    path: 'admin/clientes',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadChildren: () => import('./routes/clientes.routes').then((m) => m.clientesRoutes),
  },
  {
    path: 'admin/producciones',
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    loadChildren: () => import('./routes/producciones.routes').then((m) => m.produccionesRoutes),
  },
  {
    path: 'admin/pedidos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
  {
    path: 'admin/pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadChildren: () => import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
  {
    path: 'admin/deudores',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadComponent: () =>
      import('./pages/deudores/deudores-listar/deudores-listar.page').then((m) => m.DeudoresListarPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos',
    loadComponent: () => import('./pages/mis-pedidos/mis-pedidos.page').then((m) => m.MisPedidosPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos/crear',
    canActivate: [verificarRol(['CLIENTE'])],
    loadComponent: () =>
      import('./pages/pedidos/pedidos-cliente-crear/pedidos-cliente-crear.page').then((m) => m.PedidosClienteCrearPage),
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
