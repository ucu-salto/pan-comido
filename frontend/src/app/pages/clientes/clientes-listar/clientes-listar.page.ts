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
    IonIcon,
    RouterLink,
  ],
})
export class ClientesListarPage {
  private clientesService = inject(ClientesService);
  private alertController = inject(AlertController);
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
    const cliente = this.clientesResource
      .value()
      ?.find((c) => Number(c.id_cliente) === Number(id_cliente));
    const nombre = cliente ? cliente.nombre : `Cliente #${id_cliente}`;

    const alert = await this.alertController.create({
      header: 'Confirmar desactivación',
      message: `¿Estás seguro de que querés desactivar a ${nombre}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Desactivar',
          role: 'destructive',
          handler: async () => {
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
          },
        },
      ],
    });

    await alert.present();
  }
}