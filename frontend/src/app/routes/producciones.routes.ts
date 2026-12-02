import type { Routes } from '@angular/router';

export const produccionesRoutes: Routes = [
{
    path: '',
    loadComponent: () =>import('../pages/producciones/producciones.page').then((m) => m.ProduccionesPage)
,},];