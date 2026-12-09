import { Component, inject, resource } from '@angular/core';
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
  IonRow,
} from '@ionic/angular';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-clientes-listar',
  templateUrl: './clientes-listar.page.html',
  styleUrls: ['./clientes-listar.page.scss'],
  imports: [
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
    RouterLink,
  ],
})
export class ClientesListarPage {
  private clientesService = inject(ClientesService);
  private errorService = inject(ErrorService);

  public clientesResource = resource({
    loader: async (): Promise<Cliente[]> => {
      return this.clientesService.getAll();
    },
  });

  ionViewWillEnter(): void {
    this.clientesResource.reload();
  }

  public async handleEliminar(id_cliente: number): Promise<void> {
    try {
      await this.clientesService.delete(id_cliente);
      this.errorService.addNotification(
        NOTIFICATION_TYPES.INFO,
        'Cliente eliminado correctamente',
      );
      this.clientesResource.reload();
    } catch (error) {
      this.errorService.addErrorFromError(error as Error);
    }
  }
}