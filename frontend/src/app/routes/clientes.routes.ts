import type { Routes } from '@angular/router';

export const clientesRoutes: Routes = [
{
    path:"",
    loadComponent:()=>import('../pages/clientes/clientes.page').then((m) => m.ClientesPage),
}

];
