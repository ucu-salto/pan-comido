import type { Routes } from '@angular/router';

export const ingredientesRoutes: Routes = [
  {
    path: 'crear',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-crear/ingredientes-crear.page').then(
        (m) => m.IngredientesCrearPage,
      ),
  },
  {
    path: ':id/editar',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-editar/ingredientes-editar.page').then(
        (m) => m.IngredientesEditarPage,
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-lista/ingredientes-lista.page').then(
        (m) => m.IngredientesListaPage,
      ),
  },
];