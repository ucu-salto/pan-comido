import type { Routes } from '@angular/router';

import { verificarRol } from './guards/rol.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Ingresar',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    title: 'Inicio',
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION'])],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'admin/productos',
    title: 'Productos',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/productos.routes').then((m) => m.productosRoutes),
  },
  {
    path: 'admin/usuarios',
    title: 'Usuarios',
    canActivate: [verificarRol(['ADMIN'])],
    loadChildren: () => import('./routes/usuarios.routes').then((m) => m.usuariosRoutes),
  },
  {
    path: 'admin/ingredientes',
    title: 'Ingredientes',
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    loadChildren: () => import('./routes/ingredientes.routes').then((m) => m.ingredientesRoutes),
  },
  {
    path: 'admin/clientes',
    title: 'Clientes',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadChildren: () => import('./routes/clientes.routes').then((m) => m.clientesRoutes),
  },
  {
    path: 'admin/producciones',
    title: 'Producciones',
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    loadChildren: () => import('./routes/producciones.routes').then((m) => m.produccionesRoutes),
  },
  {
    path: 'admin/pedidos',
    title: 'Pedidos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
  {
    path: 'admin/pagos',
    title: 'Pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    loadChildren: () => import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
  {
    path: 'admin/deudores',
    title: 'Deudores',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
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
