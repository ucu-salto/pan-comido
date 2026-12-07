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
      // datos de ejemplo.

      return [
        { id_cliente: 1, nombre: 'Ana Pérez', username: 'anap', email: 'ana@example.com', telefono: '099111222', saldo: 0 },
        { id_cliente: 2, nombre: 'Luis Gómez', username: 'luisg', email: 'luis@example.com', telefono: '098333444', saldo: 1500 },
        { id_cliente: 3, nombre: 'María Silva', username: 'marias', email: 'maria@example.com', telefono: '091555666', saldo: 320 },
      ];
    },
  });
}