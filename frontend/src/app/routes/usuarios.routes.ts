import type { Routes } from '@angular/router';

export const usuariosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/usuarios/usuarios-listar/usuarios.page').then((m) => m.UsuariosPage),
  },
  {
    path: ':id_usuario/editar',
    loadComponent: () =>
      import('../pages/usuarios/usuarios-editar/usuarios-editar.page').then((m) => m.UsuariosEditarPage),
  },
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/usuarios/usuarios-crear/usuarios-crear.page').then((m) => m.UsuariosCrearPage),
  },
];
