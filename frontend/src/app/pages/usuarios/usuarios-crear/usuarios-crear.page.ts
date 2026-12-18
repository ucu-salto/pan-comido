import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { UsuarioInput } from '../../../models/usuarios-models';
import { UsuarioFormForm } from '../../../component/usuario-form/usuario-form.form';
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

@Component({
  selector: 'app-usuarios-crear',
  templateUrl: './usuarios-crear.page.html',
  styleUrls: ['./usuarios-crear.page.scss'],
  imports: [IonContent, UsuarioFormForm],
})
export class UsuariosCrearPage {
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  public usuarioVacio = signal<UsuarioInput>({
    nombre: '',
    username: '',
    email: '',
    rol: 'RECEPCION',
  });

  public async crearUsuario(usuario: UsuarioInput) {
    try {
      await this.usuariosService.create(usuario);
      this.usuarioVacio.set({
        nombre: '',
        username: '',
        email: '',
        rol: 'RECEPCION',
      });
      this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Usuario creado correctamente');
      await this.router.navigate(['/admin/usuarios']);
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  public async cancelarUsuario(): Promise<void> {
    await this.router.navigate(['/admin/usuarios']);
  }
}
