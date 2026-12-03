import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
{
    path:"",
    loadComponent: () =>import('../pages/clientes/clientes-listar/clientes-listar.page').then((m) => m.ClientesListarPage),
},
];
