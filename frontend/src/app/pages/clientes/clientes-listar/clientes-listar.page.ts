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
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';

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
      //datos de ejemplo.
      return [
        { id: 1, telefono: '099111222', saldo: 0, ultimoPedido: null, ultimoPago: null },
        { id: 2, telefono: '098333444', saldo: 1500, ultimoPedido: null, ultimoPago: null },
        { id: 3, telefono: '091555666', saldo: 320, ultimoPedido: null, ultimoPago: null },
      ];
    },
  });
}