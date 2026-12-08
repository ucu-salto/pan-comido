import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { IonCard, IonCardContent, IonInput, IonButton, IonGrid, IonRow, IonCol } from '@ionic/angular';
import { UsuarioInput } from '../../models/usuarios-models';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.form.html',
  styleUrls: ['./usuario-form.form.scss'],
  imports: [IonCard, IonCardContent, IonInput, IonButton, IonGrid, IonRow, IonCol, FormField],
})
export class UsuarioFormForm {
  public usuarioInicial = input.required<UsuarioInput>();

  public usuarioModel = linkedSignal<UsuarioInput>(() => ({ ...this.usuarioInicial() }));
  public usuarioForm = form(this.usuarioModel, (usuario) => {
    required(usuario.nombre, { message: 'Name is required' });
    required(usuario.username, { message: 'Username is required' });
    required(usuario.email, { message: 'Email is required' });
    email(usuario.email, { message: 'Email is required' });
    required(usuario.password, { message: 'Password is required' });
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
