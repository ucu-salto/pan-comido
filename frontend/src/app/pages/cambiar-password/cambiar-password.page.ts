import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonInput,
  IonInputPasswordToggle,
  IonRow,
  IonText,
} from '@ionic/angular';

import { NOTIFICATION_TYPES } from '../../models/notifications';
import { AuthService, type CambiarPasswordInput } from '../../services/api/auth.service';
import { ErrorService } from '../../services/notification/error.service';

const FORMULARIO_VACIO: CambiarPasswordInput = {
  password_actual: '',
  password_nueva: '',
  password_repetida: '',
};

// La contraseña nueva: solo números, mínimo 4 dígitos (igual que la API)
const SOLO_NUMEROS = /^[0-9]{4,}$/;

@Component({
  selector: 'app-cambiar-password',
  templateUrl: './cambiar-password.page.html',
  imports: [
    FormField,
    FormRoot,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonInput,
    IonInputPasswordToggle,
    IonRow,
    IonText,
  ],
})
export class CambiarPasswordPage {
  private authService = inject(AuthService);
  private errorService = inject(ErrorService);
  private router = inject(Router);

  // Error que devuelve la API (por ejemplo: la contraseña actual es incorrecta)
  public errorCambio = signal<string | null>(null);

  private modelo = signal<CambiarPasswordInput>({ ...FORMULARIO_VACIO });

  public passwordForm = form(
    this.modelo,
    (campos) => {
      required(campos.password_actual, { message: 'Ingresá tu contraseña actual' });

      required(campos.password_nueva, { message: 'Ingresá la contraseña nueva' });
      validate(campos.password_nueva, ({ value }) =>
        value() !== '' && !SOLO_NUMEROS.test(value())
          ? { kind: 'formato', message: 'Tiene que tener solo números y al menos 4 dígitos' }
          : undefined,
      );
      validate(campos.password_nueva, ({ value }) =>
        value() !== '' && value() === this.modelo().password_actual
          ? { kind: 'igual', message: 'La contraseña nueva tiene que ser distinta de la actual' }
          : undefined,
      );

      required(campos.password_repetida, { message: 'Repetí la contraseña nueva' });
      validate(campos.password_repetida, ({ value }) =>
        value() !== '' && value() !== this.modelo().password_nueva
          ? { kind: 'coincidencia', message: 'Las contraseñas no coinciden' }
          : undefined,
      );
    },
    { submission: { action: async () => this.cambiar() } },
  );

  private async cambiar() {
    this.errorCambio.set(null);
    try {
      await this.authService.cambiarPassword(this.modelo());
    } catch (error) {
      this.errorCambio.set(this.mensajeDeError(error));
      return;
    }

    // La API cerró las otras sesiones: cerramos esta también y se ingresa con la nueva
    this.limpiarFormulario();
    try {
      await this.authService.logout();
    } catch {
      // aunque falle la API, la sesión ya se borró del navegador
    }
    this.errorService.addNotification(
      NOTIFICATION_TYPES.INFO,
      'Contraseña actualizada. Ingresá de nuevo con la contraseña nueva.',
    );
    await this.router.navigate(['/login']);
  }

  // Ionic guarda la página: la dejamos vacía para la próxima vez
  private limpiarFormulario() {
    this.modelo.set({ ...FORMULARIO_VACIO });
    this.passwordForm().reset();
  }

  private mensajeDeError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 400) {
      return error.error?.message ?? 'Los datos ingresados no son válidos.';
    }
    if (error instanceof HttpErrorResponse && error.status === 401) {
      return 'Tu sesión venció. Ingresá de nuevo.';
    }
    return 'No se pudo cambiar la contraseña. Intentá de nuevo.';
  }
}
