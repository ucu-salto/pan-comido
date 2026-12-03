import type { Routes } from '@angular/router';
import path from 'path/win32';

export const clientesRoutes: Routes = [
{
    path:"",
    loadComponent:
      () =>import('../pages/clientes/clientes-listar/clientes-listar.page').then((m) => m.ClientesListarPage),
},
{
    path:"crear",
    loadComponent: 
      () =>import('../pages/clientes/clientes-crear/clientes-crear.page').then((m) => m.ClientesCrearPage),
},
{
    path:"editar",
    loadComponent: 
      () =>import('../pages/clientes/clientes-editar/clientes-editar.page').then((m) => m.ClientesEditarPage),
}
];
