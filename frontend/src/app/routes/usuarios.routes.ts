import type { Routes } from '@angular/router';

export const usuariosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/usuarios/usuarios-listar/usuarios.page').then((m) => m.UsuariosPage),
  },
];
