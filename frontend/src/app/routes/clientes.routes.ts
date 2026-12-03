import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
{
    path:"",
    loadComponent:()=>import('../pages/clientes/clientes-listar/clientes.page').then((m) => m.ClientesPage),
},
{
    path: 'getall',
    loadComponent: () =>
      import('../pages/clientes/get-all/get-all.page').then((m) => m.GetAllPage),
  },

  {
    path: 'create',
    loadComponent: () =>
      import('../pages/clientes/clientes-crear/clientes-crear.page').then((m) => m.CreatePage),
  },
];
