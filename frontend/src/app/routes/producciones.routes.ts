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

        path: ':id_produccion',

        loadComponent : () =>import ('../pages/producciones/producciones-ver/producciones-ver.component').then((m) => m.VerProducciones),
    },
    {
    title: 'Detalle del pedido',
    path: 'producciones/:id_produccion/pedidos/:id_pedido',
    loadComponent: () =>
    import('../pages/pedidos/pedidos-detalle/pedidos-detalle.page').then((m) => m.PedidosDetallePage),
  },
];