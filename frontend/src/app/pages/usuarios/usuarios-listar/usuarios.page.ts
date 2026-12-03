import { Component, inject, resource } from '@angular/core';
import { UsuariosService } from '../../../services/usuarios.service';
import { IonContent } from '@ionic/angular/ion-content';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  imports: [IonContent],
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
