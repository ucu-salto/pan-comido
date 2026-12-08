import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { UsuariosService } from '../../../services/api/usuarios.service';
import { UsuarioInput } from '../../../models/usuarios-models';
import { IonTitle } from '@ionic/angular';
import { UsuarioFormForm } from '../../../component/usuario-form/usuario-form.form';
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

@Component({
  selector: 'app-usuarios-crear',
  templateUrl: './usuarios-crear.page.html',
  styleUrls: ['./usuarios-crear.page.scss'],
  imports: [IonContent, IonTitle, UsuarioFormForm],
})
export class UsuariosCrearPage {
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  public usuarioVacio = signal<UsuarioInput>({
    nombre: '',
    username: '',
    email: '',
    rol: 'CLIENTE',
  });

  public errorGuardado = signal<string | null>(null);

  public async crearUsuario(usuario: UsuarioInput) {
    this.errorGuardado.set(null);

    try {
      await this.usuariosService.create(usuario);
      this.usuarioVacio.set({
        nombre: '',
        username: '',
        email: '',
        rol: 'CLIENTE',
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
