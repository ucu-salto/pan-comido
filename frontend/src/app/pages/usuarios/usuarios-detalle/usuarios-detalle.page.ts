import { DatePipe, Location } from '@angular/common';
import { Component, inject, input, numberAttribute, resource } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent } from '@ionic/angular';
import { UsuariosService } from '../../../services/api/usuarios.service';

@Component({
  selector: 'app-usuarios-detalle',
  templateUrl: './usuarios-detalle.page.html',
  styleUrls: ['./usuarios-detalle.page.scss'],
  imports: [DatePipe, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent],
})
export class UsuariosDetallePage {
  private usuariosService = inject(UsuariosService);
  private locationService = inject(Location);

  public id_usuario = input.required({ transform: numberAttribute });

  public usuarioResource = resource({
    params: () => ({ id_usuario: this.id_usuario() }),
    loader: async ({ params }) => await this.usuariosService.getById(params.id_usuario),
  });

  // Nombre del rol como se muestra en pantalla (el mismo que en el formulario de usuarios)
  public etiquetaRol(rol: string): string {
    const etiquetas: Record<string, string> = {
      ADMIN: 'Administrador',
      CLIENTE: 'Cliente',
      RECEPCION: 'Recepcionista',
      PANADERO: 'Panadero',
    };
    return etiquetas[rol] ?? rol;
  }

  public volver() {
    this.locationService.back();
  }
}
