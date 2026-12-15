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
import { Router, RouterLinkActive, RouterLink } from '@angular/router';
import type { Usuario } from '../../../models/usuarios-models';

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
      await this.mostrarAviso(
        'Contraseña no válida',
        'Tiene que tener solo números, mínimo 4. No se realizaron cambios',
      );
      return;
    }

    try {
      await this.usuariosService.restablecerPassword(usuario.id_usuario, password);
      await this.mostrarAviso('Listo', `Se cambió la contraseña de ${usuario.username}`);
    } catch (error) {
      console.error('Error al restablecer la contraseña:', error);
      await this.mostrarAviso(
        'No se pudo restablecer',
        'No se pudo cambiar la contraseña. Intentá de nuevo',
      );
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
    } catch (error) {
      console.error('Error al revocar las sesiones:', error);
      await this.mostrarAviso(
        'No se pudo revocar',
        'No se pudieron revocar las sesiones. Intentá de nuevo',
      );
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
    } catch (error) {
      console.error('Error al eliminar el usuario:', error);
      const errorAlert = await this.alertController.create({
        header: 'No se pudo eliminar',
        message: 'El usuario esta relacionado con otros registros. No se realizaron cambios',
        buttons: ['Aceptar'],
      });
      await errorAlert.present();
    }
  }
}
