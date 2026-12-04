import { Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { Usuario, UsuarioInput } from '../../../models/usuarios-models';
import {
  IonTitle,
  IonCard,
  IonText,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
} from '@ionic/angular';
import { UsuarioFormForm } from '../../../component/usuario-form/usuario-form.form';

@Component({
  selector: 'app-usuarios-crear',
  templateUrl: './usuarios-crear.page.html',
  styleUrls: ['./usuarios-crear.page.scss'],
  imports: [IonContent, IonTitle, UsuarioFormForm],
})
export class UsuariosCrearPage {
  private usuariosService = inject(UsuariosService);

  public async crearUsuario(usuario: UsuarioInput) {
    await this.usuariosService.create(usuario);
  }
}
