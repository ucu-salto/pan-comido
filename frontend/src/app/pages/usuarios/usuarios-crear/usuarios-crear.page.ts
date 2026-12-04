import { Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { Usuario } from '../../../models/usuarios-models';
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

@Component({
  selector: 'app-usuarios-crear',
  templateUrl: './usuarios-crear.page.html',
  styleUrls: ['./usuarios-crear.page.scss'],
  imports: [IonContent, IonTitle, IonCard, IonText, IonCardContent, IonInput, IonSelect, IonSelectOption, IonButton],
})
export class UsuariosCrearPage {
  private usuariosService = inject(UsuariosService);

  public async crearUsuario(usuario: Usuario) {
    await this.usuariosService.create(usuario);
  }
}
