import { Component, inject, resource } from '@angular/core';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { IonContent } from '@ionic/angular/ion-content';
import {
  IonCard,
  IonCardTitle,
  IonCardHeader,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonRouterLink,
} from '@ionic/angular';
import { Router, RouterLinkActive, RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardTitle,
    IonCardHeader,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonRouterLink,
    RouterLink,
  ],
})
export class UsuariosPage {
  private usuariosService = inject(UsuariosService);
  public usuariosResource = resource({
    loader: async () => {
      const usuarios = await this.usuariosService.getAll();
      return usuarios;
    },
  });
}
