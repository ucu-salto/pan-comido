import type { Routes } from '@angular/router';

export const produccionesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/producciones/producciones-listado/producciones.page').then((m) => m.ListarProducciones),
  },
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/producciones/producciones-crear/crear-producciones.page').then((m) => m.Crear),
  },
  {
    path: 'monitor',
    loadComponent: () =>
      import('../pages/producciones/monitor-totales/monitor-totales.page').then((m) => m.MonitorTotalesPage),
  },
  
  {
    path: ':id_produccion/productos',
    loadComponent: () =>
      import('../pages/producciones/produccion-productos/produccion-productos.page').then(
        (m) => m.ProduccionProductosPage,
      ),
  },
  {
    path: ':id_produccion/productos/:id_producto/ingredientes',
    loadComponent: () =>
      import('../pages/producciones/produccion-ingredientes/produccion-ingredientes.page').then(
        (m) => m.ProductoIngredientesPage,
      ),
  },
  {
    path: ':id_produccion/pedidos',
    loadComponent: () =>
      import('../pages/producciones/producciones-pedidos/producciones-pedidos.page').then(
        (m) => m.ProduccionPedidosPage,
      ),
  },
  {
    path: ':id_produccion',
    loadComponent: () =>
      import('../pages/producciones/producciones-ver/producciones-ver.component').then((m) => m.VerProducciones),
  },
];
