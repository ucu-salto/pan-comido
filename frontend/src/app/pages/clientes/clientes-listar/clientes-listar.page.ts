import { Component, inject, resource } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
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
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-clientes-listar',
  templateUrl: './clientes-listar.page.html',
  styleUrls: ['./clientes-listar.page.scss'],
  imports: [
    DatePipe,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonIcon,
    RouterLink,
  ],
})
export class ClientesListarPage {
  private clientesService = inject(ClientesService);
  private errorService = inject(ErrorService);

  constructor() {
    addIcons({ addOutline, eyeOutline, createOutline, trashOutline });
  }

  public clientesResource = resource({
    loader: async (): Promise<Cliente[]> => {
      return this.clientesService.getAll();
    },
  });

  ionViewWillEnter(): void {
    this.clientesResource.reload();
  }

  public async handleDesactivar(id_cliente: number): Promise<void> {
    try {
      await this.clientesService.delete(id_cliente);
      this.errorService.addNotification(
        NOTIFICATION_TYPES.INFO,
        'Cliente desactivado correctamente',
      );
      this.clientesResource.reload();
    } catch (error) {
      this.errorService.addErrorFromError(error as Error);
    }
  }
}