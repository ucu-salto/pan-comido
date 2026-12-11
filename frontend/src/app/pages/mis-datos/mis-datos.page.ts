import { Component, inject, resource } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonRow,
  IonText,
} from '@ionic/angular';

import { AuthService } from '../../services/api/auth.service';
import { ClientesService } from '../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-mis-datos',
  templateUrl: './mis-datos.page.html',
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
    IonText,
  ],
})
export class MisDatosPage {
  private authService = inject(AuthService);
  private clientesService = inject(ClientesService);

  // Datos del cliente logueado (en la base, id_cliente es el mismo id_usuario)
  public clienteResource = resource({
    loader: async () => {
      const usuario = this.authService.getUsuario();
      if (!usuario) {
        return null;
      }
      return await this.clientesService.getById(usuario.id_usuario);
    },
  });
}
