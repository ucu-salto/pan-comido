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
} from '@ionic/angular';

import type { Cliente} from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-listar',
  templateUrl: './clientes-listar.page.html',
  styleUrls: ['./clientes-listar.page.scss'],
  imports: [
    IonContent,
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

  public clientesResource = resource({
    loader: async (): Promise<Cliente[]> => {
      return this.clientesService.getAll();
    },
  });

  ionViewWillEnter() {
    this.clientesResource.reload();
  }

public async handleEliminar(id_cliente: number): Promise<void> {
    await this.clientesService.delete(id_cliente);
    this.clientesResource.reload();
  }
}