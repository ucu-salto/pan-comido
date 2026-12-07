import type { Routes } from '@angular/router';

export const produccionesRoutes: Routes = [
    {
        path: '',
        loadComponent: () =>import('../pages/producciones/producciones-listado/producciones.page').then((m) => m.ListarProducciones),
    },
    {
        path: 'crear',
        loadComponent : () =>import('../pages/producciones/producciones-crear/crear-producciones.page').then((m) => m.Crear),
    },
    {
        path: 'editar/:id_produccion',
        loadComponent : () =>import('../pages/producciones/producciones-editar/editar-producciones.page').then((m) => m.Modificar),
    },
    {

        path: ':id_produccion',

        loadComponent : () =>import ('../pages/producciones/producciones-ver/producciones-ver.component').then((m) => m.VerProducciones),
    }
];