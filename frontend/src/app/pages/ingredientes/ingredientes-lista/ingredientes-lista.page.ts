import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-lista',
  templateUrl: './ingredientes-lista.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
})
export class IngredientesListaPage {
  private ingredientesService = inject(IngredientesService);

  public ingredientesResource = resource({
    loader: async () => await this.ingredientesService.getAll(),
  });
}
