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
import { JsonPipe } from '@angular/common';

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
    JsonPipe,
  ],
})
export class UsuarioFormForm {
  public usuarioInicial = input.required<UsuarioInput>();

  public usuarioModel = linkedSignal<UsuarioInput>(() => ({ ...this.usuarioInicial() }));
  public usuarioForm = form(this.usuarioModel, (usuario) => {
    required(usuario.nombre, { message: 'Nombre is required' });
    required(usuario.username, { message: 'Nombre de usuario is required' });
    required(usuario.email, { message: 'Email is required' });
    email(usuario.email, { message: 'Email is required' });
    required(usuario.rol, { message: 'Rol is required' });
  });

  public guardar = output<UsuarioInput>();
  public cancelar = output<void>();

  public emitGuardar(event: SubmitEvent): void {
    event.preventDefault();

    if (!this.usuarioForm().valid()) {
      this.usuarioForm().markAsTouched();
      return;
    }

    this.guardar.emit({ ...this.usuarioModel() });
  }

  public emitirCancelar(): void {
    this.cancelar.emit();
  }
}
