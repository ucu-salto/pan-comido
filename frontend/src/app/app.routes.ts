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
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION'])],
    title: 'Inicio',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'admin/productos',
    canActivate: [verificarRol(['ADMIN'])],
    title: 'Productos',
    loadChildren: () => import('./routes/productos.routes').then((m) => m.productosRoutes),
  },
  {
    path: 'admin/usuarios',
    canActivate: [verificarRol(['ADMIN'])],
    title: 'Usuarios',
    loadChildren: () => import('./routes/usuarios.routes').then((m) => m.usuariosRoutes),
  },
  {
    path: 'admin/ingredientes',
    canActivate: [verificarRol(['ADMIN', 'PANADERO'])],
    title: 'Ingredientes',
    loadChildren: () => import('./routes/ingredientes.routes').then((m) => m.ingredientesRoutes),
  },
  {
    path: 'admin/clientes',
    canActivate: [verificarRol(['ADMIN'])],
    title: 'Clientes',
    loadChildren: () => import('./routes/clientes.routes').then((m) => m.clientesRoutes),
  },
  {
    path: 'admin/producciones',
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION'])],
    title: 'Producciones',
    loadChildren: () => import('./routes/producciones.routes').then((m) => m.produccionesRoutes),
  },
  {
    path: 'admin/pedidos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION', 'PANADERO'])],
    title: 'Pedidos',
    loadChildren: () => import('./routes/pedidos.routes').then((m) => m.pedidosRoutes),
  },
  {
    path: 'admin/pagos',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    title: 'Pagos',
    loadChildren: () => import('./routes/pagos.routes').then((m) => m.pagosRoutes),
  },
  {
    path: 'admin/deudores',
    canActivate: [verificarRol(['ADMIN', 'RECEPCION'])],
    title: 'Deudores',
    loadComponent: () =>
      import('./pages/deudores/deudores-listar/deudores-listar.page').then((m) => m.DeudoresListarPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos',
    canActivate: [verificarRol(['ADMIN', 'CLIENTE'])],
    loadComponent: () => import('./pages/mis-pedidos/mis-pedidos.page').then((m) => m.MisPedidosPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos/crear',
    canActivate: [verificarRol(['CLIENTE'])],
    loadComponent: () =>
      import('./pages/pedidos/pedidos-cliente-crear/pedidos-cliente-crear.page').then((m) => m.PedidosClienteCrearPage),
  },
  {
    path: 'clientes/:id_cliente/pedidos/:id_pedido',
    title: 'Detalle del pedido',
    canActivate: [verificarRol(['ADMIN', 'CLIENTE'])],
    loadComponent: () =>
      import('./pages/pedidos/pedidos-detalle/pedidos-detalle.page').then((m) => m.PedidosDetallePage),
  },
  {
    path: 'mis-datos',
    canActivate: [verificarRol(['CLIENTE'])],
    loadComponent: () => import('./pages/mis-datos/mis-datos.page').then((m) => m.MisDatosPage),
  },
  {
    path: 'cambiar-password',
    canActivate: [verificarRol(['ADMIN', 'PANADERO', 'RECEPCION', 'CLIENTE'])],
    title: 'Cambiar contraseña',
    loadComponent: () => import('./pages/cambiar-password/cambiar-password.page').then((m) => m.CambiarPasswordPage),
  },
  {
    path: 'sobre-ucu',
    title: 'Sobre UCU',
    loadComponent: () => import('./pages/sobre-ucu/sobre-ucu.page').then((m) => m.SobreUcuPage),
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
