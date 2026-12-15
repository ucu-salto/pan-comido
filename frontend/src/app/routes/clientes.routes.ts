import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
  {
    path: '',
    title: 'Clientes',
    loadComponent: () =>
      import('../pages/clientes/clientes-listar/clientes-listar.page').then(
        (m) => m.ClientesListarPage,
      ),
  },
  {
    path: 'crear',
    title: 'Clientes Crear',
    loadComponent: () =>
      import('../pages/clientes/clientes-crear/clientes-crear.page').then(
        (m) => m.ClientesCrearPage,
      ),
  },
  {
    path: ':id_cliente/editar',
    title: 'Clientes Editar',
    loadComponent: () =>
      import('../pages/clientes/clientes-editar/clientes-editar.page').then(
        (m) => m.ClientesEditarPage,
      ),
  },
  {
    path: ':id_cliente',
    title: 'Clientes Ver',
    loadComponent: () =>
      import('../pages/clientes/clientes-ver/clientes-ver.page').then(
        (m) => m.ClientesVerPage,
      ),
  },
];