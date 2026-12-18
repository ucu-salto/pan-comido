import { Component, inject, resource } from '@angular/core';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { IonContent } from '@ionic/angular/ion-content';
import {
  AlertController,
  IonCard,
  IonCardTitle,
  IonCardHeader,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonRouterLink,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/angular';
import { RouterLink } from '@angular/router';
import type { Usuario } from '../../../models/usuarios-models';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { ErrorService } from '../../../services/notification/error.service';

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
    IonGrid,
    IonRow,
    IonCol,
  ],
})
export class UsuariosPage {
  private usuariosService = inject(UsuariosService);
  private alertController = inject(AlertController);
  private errorService = inject(ErrorService);

  public usuariosResource = resource({
    loader: async () => {
      const usuarios = await this.usuariosService.getAll();
      return usuarios;
    },
  });

  public async pedirNuevaPassword(usuario: Usuario): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Restablecer contraseña',
      message: `Nueva contraseña para ${usuario.username} (solo números, mínimo 4)`,
      inputs: [
        {
          name: 'password',
          type: 'password',
          placeholder: 'Nueva contraseña',
          attributes: { inputmode: 'numeric', 'aria-label': 'Nueva contraseña' },
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Restablecer', role: 'confirm' },
      ],
    });

    await alert.present();
    const { role, data } = await alert.onDidDismiss();
    if (role !== 'confirm') {
      return;
    }

    const password: string = data.values.password;
    if (!/^[0-9]{4,}$/.test(password)) {
      this.errorService.addNotification(
        NOTIFICATION_TYPES.ERROR,
        'La contraseña debe tener solo números y un mínimo de 4. No se realizaron cambios',
      );
      return;
    }

    try {
      await this.usuariosService.restablecerPassword(usuario.id_usuario, password);
      await this.mostrarAviso('Listo', `Se cambió la contraseña de ${usuario.username}`);
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  public async confirmarRevocacion(usuario: Usuario): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Revocar sesiones',
      message: `¿Estás seguro de que querés cerrar todas las sesiones de ${usuario.username}? Va a tener que iniciar sesión de nuevo`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Revocar', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') {
      return;
    }

    try {
      await this.usuariosService.revocarSesiones(usuario.id_usuario);
      await this.mostrarAviso('Listo', `Se revocaron las sesiones de ${usuario.username}`);
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  private async mostrarAviso(header: string, message: string): Promise<void> {
    const alert = await this.alertController.create({ header, message, buttons: ['Aceptar'] });
    await alert.present();
  }

  public async confirmarEliminacion(usuario: Usuario): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que querés eliminar a ${usuario.username}? Esta acción no se puede deshacer`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') {
      return;
    }

    try {
      await this.usuariosService.delete(usuario.id_usuario);
      this.usuariosResource.reload();
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  ionViewWillEnter(): void {
    this.usuariosResource.reload();
  }
}
