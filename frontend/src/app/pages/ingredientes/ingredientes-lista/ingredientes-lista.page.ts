import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonRow,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, eyeOutline, trashOutline } from 'ionicons/icons';

import type { Ingrediente } from '../../../models/ingredientes.model';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-lista',
  templateUrl: './ingredientes-lista.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonIcon,
    IonRow,
  ],
})
export class IngredientesListaPage {
  private ingredientesService = inject(IngredientesService);
  private alertController = inject(AlertController);

  public ingredientesResource = resource({
    loader: async () => await this.ingredientesService.getAll(),
  });

  constructor() {
    addIcons({ addOutline, createOutline, eyeOutline, trashOutline });
  }

  // Ionic guarda la página en memoria: al volver de crear o editar se recarga la lista
  ionViewWillEnter(): void {
    this.ingredientesResource.reload();
  }

  public async confirmarEliminacion(ingrediente: Ingrediente): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que querés eliminar ${ingrediente.nombre}? Esta acción no se puede deshacer`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') {
      return;
    }

    try {
      await this.ingredientesService.delete(ingrediente.id_ingrediente);
      this.ingredientesResource.reload();
    } catch (error) {
      console.error('Error al eliminar el ingrediente:', error);
      const errorAlert = await this.alertController.create({
        header: 'No se pudo eliminar',
        message:
          'No se pudo eliminar el ingrediente. Puede que se esté usando en uno o más productos. No se realizaron cambios',
        buttons: ['Aceptar'],
      });
      await errorAlert.present();
    }
  }
}
