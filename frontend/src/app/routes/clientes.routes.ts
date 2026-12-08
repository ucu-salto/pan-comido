import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/clientes/clientes-listar/clientes-listar.page').then(
        (m) => m.ClientesListarPage,
      ),
  },
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/clientes/clientes-crear/clientes-crear.page').then(
        (m) => m.ClientesCrearPage,
      ),
  },
  {
    path: ':id_cliente/editar',
    loadComponent: () =>
      import('../pages/clientes/clientes-editar/clientes-editar.page').then(
        (m) => m.ClientesEditarPage,
      ),
  },
  {
    path: ':id_cliente',
    loadComponent: () =>
      import('../pages/clientes/clientes-ver/clientes-ver.page').then(
        (m) => m.ClientesVerPage,
      ),
  },
];