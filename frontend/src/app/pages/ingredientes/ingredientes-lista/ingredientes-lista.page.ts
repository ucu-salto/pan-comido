import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonText,
} from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-lista',
  templateUrl: './ingredientes-lista.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonButtons,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonCardContent,
    IonIcon,
    IonText,
  ],
})
export class IngredientesListaPage {
  private ingredientesService = inject(IngredientesService);

  public errorMessage = '';
  public eliminandoId: number | null = null;

  public ingredientesResource = resource({
    loader: async () => await this.ingredientesService.getAll(),
  });

  async eliminarIngrediente(id: number): Promise<void> {
    if (this.eliminandoId !== null) {
      return;
    }

    if (!window.confirm('¿Deseas borrar este ingrediente?')) {
      return;
    }

    this.errorMessage = '';
    this.eliminandoId = id;
    try {
      await this.ingredientesService.delete(id);
      await this.ingredientesResource.reload();
    } catch {
      this.errorMessage = 'No se pudo borrar el ingrediente. Intenta nuevamente.';
    } finally {
      this.eliminandoId = null;
    }
  }
}
