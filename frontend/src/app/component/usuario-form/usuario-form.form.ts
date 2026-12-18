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
    FormField,
  ],
})
export class UsuarioFormForm {
  public usuarioInicial = input.required<UsuarioInput>();

  public usuarioModel = linkedSignal<UsuarioInput>(() => ({ ...this.usuarioInicial() }));
  public usuarioForm = form(this.usuarioModel, (usuario) => {
    required(usuario.nombre, { message: 'El nombre es obligatorio' });
    required(usuario.username, { message: 'El nombre de usuario es obligatorio' });
    required(usuario.email, { message: 'El correo electrónico es obligatorio' });
    email(usuario.email, { message: 'Ingresá un correo electrónico válido' });
    required(usuario.rol, { message: 'El rol es obligatorio' });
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
