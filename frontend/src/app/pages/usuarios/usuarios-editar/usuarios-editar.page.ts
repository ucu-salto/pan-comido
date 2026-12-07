import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { IonTitle } from '@ionic/angular';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { Usuario, UsuarioInput } from '../../../models/usuarios-models';
import { UsuarioFormForm } from '../../../component/usuario-form/usuario-form.form';
import { Router } from '@angular/router';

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

  public errorGuardado = signal<string | null>(null);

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
    this.errorGuardado.set(null);

    let usuarioActualizado: Usuario | null;
    try {
      usuarioActualizado = await this.usuariosService.update(this.id_usuario(), usuarioEditado);
    } catch (error) {
      console.error('Error al actualizar el usuario:', error);
      this.errorGuardado.set('No se pudo guardar el usuario. Intentalo de nuevo');
      return;
    }

    if (!usuarioActualizado) {
      this.errorGuardado.set('No se pudo actualizar el usuario');
      return;
    }

    await this.router.navigate(['/admin/usuarios']);
  }

  public async cancelarUsuario(): Promise<void> {
    await this.router.navigate(['/admin/usuarios']);
  }
}
