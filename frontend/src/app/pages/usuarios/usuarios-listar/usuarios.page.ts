import { Component, inject, resource } from '@angular/core';
import { UsuariosService } from '../../../services/usuarios.service';
import { IonContent } from '@ionic/angular/ion-content';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonHeader } from '@ionic/angular/ion-header';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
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
