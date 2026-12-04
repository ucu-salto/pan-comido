import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/ion-content';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
} from '@ionic/angular';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { Usuario } from '../../../models/usuarios-models';

@Component({
  selector: 'app-usuarios-editar',
  templateUrl: './usuarios-editar.page.html',
  styleUrls: ['./usuarios-editar.page.scss'],
  imports: [
    FormsModule,
    IonButton,
    IonCard,
    IonContent,
    IonInput,
    IonTitle,
    IonCardContent,
    IonText,
    IonSelect,
    IonSelectOption,
  ],
})
export class UsuariosEditarPage {
  public id_usuario = input.required<number>();

  private usuariosService = inject(UsuariosService);

  private usuarioResource = resource({
    params: () => {
      const id_usuario = this.id_usuario();
      if (!id_usuario) {
        return undefined;
      }
      return { id_usuario };
    },
    loader: async (opciones) => {
      const id_usuario = opciones.params.id_usuario;
      const usuario = await this.usuariosService.getById(id_usuario);
      return usuario;
    },
  });

  public usuario = computed<Usuario | null>(() => {
    const u = this.usuarioResource.value();
    if (!u) {
      return null;
    }
    return u;
  });
}
