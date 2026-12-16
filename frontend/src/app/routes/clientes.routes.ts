import type { Routes } from '@angular/router';
import { verificarRol } from '../guards/rol.guard';

export const clientesRoutes: Routes = [
  {
    path: '',
    title: 'Clientes',
    canActivate: [verificarRol(['ADMIN'])],
    loadComponent: () =>
      import('../pages/clientes/clientes-listar/clientes-listar.page').then(
        (m) => m.ClientesListarPage,
      ),
  },
  {
    path: 'crear',
    title: 'Clientes Crear',
    canActivate: [verificarRol(['ADMIN'])],
    loadComponent: () =>
      import('../pages/clientes/clientes-crear/clientes-crear.page').then(
        (m) => m.ClientesCrearPage,
      ),
  },
  {
    path: ':id_cliente/editar',
    title: 'Clientes Editar',
    canActivate: [verificarRol(['ADMIN'])],
    loadComponent: () =>
      import('../pages/clientes/clientes-editar/clientes-editar.page').then(
        (m) => m.ClientesEditarPage,
      ),
  },
  {
    path: ':id_cliente',
    title: 'Clientes Ver',
    canActivate: [verificarRol(['ADMIN'])],
    loadComponent: () =>
      import('../pages/clientes/clientes-ver/clientes-ver.page').then(
        (m) => m.ClientesVerPage,
      ),
  },
];