import type { Routes } from '@angular/router';

export const ingredientesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-lista/ingredientes-lista.page').then(
        (m) => m.IngredientesListaPage,
      ),
  },
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-crear/ingredientes-crear.page').then(
        (m) => m.IngredientesCrearPage,
      ),
  },
  {
    path: ':id_ingrediente/editar',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-editar/ingredientes-editar.page').then(
        (m) => m.IngredientesEditarPage,
      ),
  },
  {
    path: ':id_ingrediente',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-ver/ingredientes-ver.page').then(
        (m) => m.IngredientesVerPage,
      ),
  },
];
