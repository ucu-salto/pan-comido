import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import {
  IonCard,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
} from '@ionic/angular';
import { UsuarioInput } from '../../models/usuarios-models';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.form.html',
  styleUrls: ['./usuario-form.form.scss'],
  imports: [
    IonCard,
    IonCardContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonText,
    FormField,
  ],
})
export class UsuarioFormForm {
  public usuarioInicial = input.required<UsuarioInput>();

  public usuarioModel = linkedSignal<UsuarioInput>(() => ({ ...this.usuarioInicial() }));
  public usuarioForm = form(this.usuarioModel, (usuario) => {
    required(usuario.nombre);
    required(usuario.username);
    required(usuario.email);
    email(usuario.email);
    required(usuario.rol);
  });

  public mensajeError = input<string | null>(null);
  public errorValidacion = signal<string | null>(null);

  public guardar = output<UsuarioInput>();
  public cancelar = output<void>();

  public emitGuardar(event: SubmitEvent): void {
    event.preventDefault();
    this.errorValidacion.set(null);

    if (!this.usuarioForm().valid()) {
      this.errorValidacion.set('Datos del formulario inválidos');
      this.usuarioForm().markAsTouched();
      return;
    }

    this.guardar.emit({ ...this.usuarioModel() });
  }

  public emitirCancelar(): void {
    this.cancelar.emit();
  }
}
