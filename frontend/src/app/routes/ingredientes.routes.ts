import type { Routes } from '@angular/router';

export const ingredientesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../pages/ingredientes/ingredientes-lista/ingredientes-lista.page').then(
        (m) => m.IngredientesListaPage,
      ),
  },
];