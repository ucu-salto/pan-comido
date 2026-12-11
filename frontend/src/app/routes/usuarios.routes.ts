import type { Routes } from '@angular/router';

export const usuariosRoutes: Routes = [
  {
    title: 'Usuarios',
    path: '',
    loadComponent: () => import('../pages/usuarios/usuarios-listar/usuarios.page').then((m) => m.UsuariosPage),
  },
  {
    title: 'Editar usuario',
    path: ':id_usuario/editar',
    loadComponent: () =>
      import('../pages/usuarios/usuarios-editar/usuarios-editar.page').then((m) => m.UsuariosEditarPage),
  },
  {
    title: 'Registrar usuario',
    path: 'crear',
    loadComponent: () =>
      import('../pages/usuarios/usuarios-crear/usuarios-crear.page').then((m) => m.UsuariosCrearPage),
  },
  {
    title: 'Detalle del usuario',
    path: ':id_usuario',
    loadComponent: () =>
      import('../pages/usuarios/usuarios-detalle/usuarios-detalle.page').then((m) => m.UsuariosDetallePage),
  },
];
