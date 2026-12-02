import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
{
    path:"",
    loadComponent:()=>import('../pages/clientes/clientes.page').then((m) => m.ClientesPage),
},
{
    path: 'getall',
    loadComponent: () =>
      import('../pages/clientes/get-all/get-all.page').then((m) => m.GetAllPage),
  },
  {
    path: 'getbyid',
    loadComponent: () =>
      import('../pages/clientes/get-by-id/get-by-id.page').then((m) => m.GetByIdPage),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('../pages/clientes/create/create.page').then((m) => m.CreatePage),
  },
  {
    path: 'getbyname',
    loadComponent: () =>
      import('../pages/clientes/get-by-name/get-by-name.page').then((m) => m.GetByNamePage),
  },
  {
    path: 'getbynumber',
    loadComponent: () =>
      import('../pages/clientes/get-by-number/get-by-number.page').then((m) => m.GetByNumberPage),
  },
];
