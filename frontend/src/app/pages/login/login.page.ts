import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonImg,
  IonInput,
  IonText,
} from '@ionic/angular';

import { AuthService, type LoginInput } from '../../services/api/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
  imports: [
    FormField,
    FormRoot,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonImg,
    IonInput,
    IonText,
  ],
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  public errorLogin = signal<string | null>(null);

  // Viene del link: /login?telefono=099123456 (lo carga el router solo)
  public telefono = input<string | null>();

  // Arranca con el teléfono del link, si vino; igual se puede escribir
  private modelo = linkedSignal<LoginInput>(() => ({
    username: this.telefono() ?? '',
    password: '',
  }));

  public loginForm = form(
    this.modelo,
    (login) => {
      required(login.username, { message: 'El usuario o teléfono es obligatorio' });
      required(login.password, { message: 'La contraseña es obligatoria' });
    },
    { submission: { action: async () => this.ingresar() } },
  );

  private async ingresar() {
    this.errorLogin.set(null);
    try {
      await this.authService.login(this.modelo());

      // Ionic guarda la página: la dejamos vacía para la próxima vez
      this.modelo.set({ username: '', password: '' });
      this.loginForm().reset();

      await this.router.navigate([this.paginaDeInicio()]);
    } catch (error) {
      const datosIncorrectos = error instanceof HttpErrorResponse && error.status === 401;
      this.errorLogin.set(
        datosIncorrectos ? 'Usuario, teléfono o contraseña incorrectos.' : 'No se pudo iniciar sesión. Intentá de nuevo.',
      );
    }
  }

  // Página donde arranca cada rol después del login
  private paginaDeInicio(): string {
    const usuario = this.authService.usuario();
    switch (usuario?.rol) {
      case 'PANADERO':
        return '/admin/producciones';
      case 'RECEPCION':
        return '/admin/pedidos';
      case 'CLIENTE':
        return `/clientes/${usuario.id_usuario}/pedidos`;
      default:
        return '/home';
    }
  }
}
