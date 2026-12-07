import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { IonTitle } from '@ionic/angular';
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
  imports: [IonContent, IonTitle, UsuarioFormForm],
})
export class UsuariosEditarPage {
  public id_usuario = input.required<number>();
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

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

  public async cancelarUsuario(): Promise<void> {
    await this.router.navigate(['/admin/usuarios']);
  }
}
