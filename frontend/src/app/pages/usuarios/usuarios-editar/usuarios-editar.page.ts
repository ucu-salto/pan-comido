import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { AlertController, IonButton, IonCard, IonCardContent, IonTitle } from '@ionic/angular';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { Usuario, UsuarioInput } from '../../../models/usuarios-models';
import { UsuarioFormForm } from '../../../component/usuario-form/usuario-form.form';
import { Router } from '@angular/router';
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

@Component({
  selector: 'app-usuarios-editar',
  templateUrl: './usuarios-editar.page.html',
  styleUrls: ['./usuarios-editar.page.scss'],
  imports: [IonContent, IonTitle, IonButton, IonCard, IonCardContent, UsuarioFormForm],
})
export class UsuariosEditarPage {
  public id_usuario = input.required<number>();
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);
  private alertController = inject(AlertController);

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

  public async handleGuardar(usuarioEditado: UsuarioInput): Promise<void> {
    let usuarioActualizado: Usuario | null;
    try {
      usuarioActualizado = await this.usuariosService.update(this.id_usuario(), usuarioEditado);
      this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Usuario actualizado correctamente');
      await this.router.navigate(['/admin/usuarios']);
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  // Desactiva o reactiva al usuario. No borra nada: conserva su información e historial.
  public async confirmarCambioEstado(usuario: Usuario): Promise<void> {
    const desactivar = usuario.activo;
    const accion = desactivar ? 'desactivar' : 'activar';
    const alert = await this.alertController.create({
      header: desactivar ? 'Confirmar desactivación' : 'Confirmar activación',
      message: desactivar
        ? `¿Querés desactivar a ${usuario.username}? No va a poder acceder al sistema, pero se conserva su información y su historial.`
        : `¿Querés activar a ${usuario.username}? Va a poder volver a acceder al sistema.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: desactivar ? 'Desactivar' : 'Activar', role: 'confirm' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'confirm') {
      return;
    }

    try {
      await this.usuariosService.updateStatus(usuario.id_usuario, !desactivar);
      this.usuarioResource.reload();
    } catch (error) {
      console.error(`Error al ${accion} el usuario:`, error);
      const errorAlert = await this.alertController.create({
        header: `No se pudo ${accion}`,
        message: 'No se realizaron cambios',
        buttons: ['Aceptar'],
      });
      await errorAlert.present();
    }
  }

  public async cancelarUsuario(): Promise<void> {
    await this.router.navigate(['/admin/usuarios']);
  }
}
