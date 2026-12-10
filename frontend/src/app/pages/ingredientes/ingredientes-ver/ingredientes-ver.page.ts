import { Component, inject, input, numberAttribute, resource } from '@angular/core';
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
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-ver',
  templateUrl: './ingredientes-ver.page.html',
  styleUrls: ['./ingredientes-ver.page.scss'],
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonIcon,
    IonText,
  ],
})
export class IngredientesVerPage {
  // viene de la ruta :id_ingrediente
  public id_ingrediente = input.required({ transform: numberAttribute });

  private ingredientesService = inject(IngredientesService);

  public ingredienteResource = resource({
    params: () => ({ id_ingrediente: this.id_ingrediente() }),
    loader: async ({ params }) => await this.ingredientesService.getById(params.id_ingrediente),
  });

  constructor() {
    addIcons({ arrowBackOutline });
  }
}
