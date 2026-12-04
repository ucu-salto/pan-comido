import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonIcon,
} from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-lista',
  templateUrl: './ingredientes-lista.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonCardContent,
    IonIcon,
  ],
})
export class IngredientesListaPage {
  private ingredientesService = inject(IngredientesService);

  public ingredientesResource = resource({
    loader: async () => await this.ingredientesService.getAll(),
  });
}
