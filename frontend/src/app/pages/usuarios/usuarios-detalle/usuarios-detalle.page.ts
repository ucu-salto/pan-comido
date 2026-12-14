import { DatePipe, Location } from '@angular/common';
import { Component, inject, input, numberAttribute, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent } from '@ionic/angular';
import { UsuariosService } from '../../../services/api/usuarios.service';

@Component({
  selector: 'app-usuarios-detalle',
  templateUrl: './usuarios-detalle.page.html',
  styleUrls: ['./usuarios-detalle.page.scss'],
  imports: [
    DatePipe,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
  ],
})
export class UsuariosDetallePage {
  private usuariosService = inject(UsuariosService);
  private locationService = inject(Location);

  public id_usuario = input.required({ transform: numberAttribute });

  public usuarioResource = resource({
    params: () => ({ id_usuario: this.id_usuario() }),
    loader: async ({ params }) => await this.usuariosService.getById(params.id_usuario),
  });

  public volver() {
    this.locationService.back();
  }
}
