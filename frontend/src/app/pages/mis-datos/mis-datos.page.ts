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
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRow,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { callOutline, keyOutline, mailOutline, walletOutline } from 'ionicons/icons';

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
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonButton,
    IonSpinner,
    IonText,
    RouterLink,
  ],
})
export class MisDatosPage {
  private authService = inject(AuthService);
  private clientesService = inject(ClientesService);

  // Datos del cliente logueado (en la base, id_cliente es el mismo id_usuario)
  public clienteResource = resource({
    loader: async () => {
      const usuario = this.authService.usuario();
      if (!usuario) {
        return null;
      }
      return await this.clientesService.getById(usuario.id_usuario);
    },
  });

  constructor() {
    addIcons({ mailOutline, callOutline, walletOutline, keyOutline });
  }

  // Muestra el saldo con un decimal y coma (ej: 150,0)
  public formatearSaldo(saldo: number): string {
    return Number(saldo).toFixed(1).replace('.', ',');
  }
}
