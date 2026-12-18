import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormField, email, form, required, validate } from '@angular/forms/signals';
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

// Lo que edita el formulario: la contraseña siempre existe (vacía si no se pide)
type UsuarioFormValor = Omit<UsuarioInput, 'password'> & { password: string };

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
  // Al crear un usuario se pide la contraseña; al editar no (se restablece desde el listado)
  public pedirPassword = input(false);

  public usuarioModel = linkedSignal<UsuarioFormValor>(() => ({ ...this.usuarioInicial(), password: '' }));
  public usuarioForm = form(this.usuarioModel, (usuario) => {
    required(usuario.nombre, { message: 'El nombre es obligatorio' });
    required(usuario.username, { message: 'El nombre de usuario es obligatorio' });
    required(usuario.email, { message: 'El correo electrónico es obligatorio' });
    email(usuario.email, { message: 'Ingresá un correo electrónico válido' });
    required(usuario.rol, { message: 'El rol es obligatorio' });
    validate(usuario.password, ({ value }) => {
      if (!this.pedirPassword()) {
        return undefined;
      }
      const password = value();
      if (password === '') {
        return { kind: 'required', message: 'La contraseña es obligatoria' };
      }
      return /^[0-9]{4,}$/.test(password)
        ? undefined
        : { kind: 'pattern', message: 'La contraseña debe tener al menos 4 números' };
    });
  });
  public guardar = output<UsuarioInput>();
  public cancelar = output<void>();

  public emitGuardar(event: SubmitEvent): void {
    event.preventDefault();

    if (!this.usuarioForm().valid()) {
      this.usuarioForm().markAsTouched();
      return;
    }

    // Al editar no se manda la contraseña
    const { password, ...usuario } = this.usuarioModel();
    this.guardar.emit(this.pedirPassword() ? { ...usuario, password } : usuario);
  }

  public emitirCancelar(): void {
    this.cancelar.emit();
  }
}
