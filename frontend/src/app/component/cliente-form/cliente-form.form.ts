import { Component, input, linkedSignal, output } from '@angular/core';
import { email, form, required, submit, validate, FormField } from '@angular/forms/signals';
import {
  IonButton,
  IonCardTitle,
  IonCol,
  IonGrid,
  IonInput,
  IonRow,
  IonText,
} from '@ionic/angular';
import { Cliente } from '../../services/api/services/api/clientes.service';

// Lo que edita el formulario: la contraseña siempre existe (vacía si no se pide)
type ClienteFormValor = Cliente & { password: string };

@Component({
  selector: 'app-cliente-form',
  templateUrl: './cliente-form.form.html',
  styleUrls: ['./cliente-form.form.scss'],
  imports: [
    FormField,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonButton,
    IonText
  ],
})
export class ClienteFormComponent {
  protected readonly Number = Number;

  public titulo = input('Cliente');
  public clienteInicial = input.required<Cliente>();
  public mostrarSaldo = input(false);
  // Al registrar un cliente se pide la contraseña; al editar no
  public pedirPassword = input(false);

  public guardado = output<Cliente & { password?: string }>();
  public cancelado = output<void>();

  public cliente = linkedSignal<ClienteFormValor>(() => ({ ...this.clienteInicial(), password: '' }));

  public clienteForm = form(this.cliente, (schemaPath) => {
    required(schemaPath.nombre, { message: 'El nombre es obligatorio' });
    required(schemaPath.username, { message: 'El nombre de usuario es obligatorio' });
    required(schemaPath.email, { message: 'El correo electrónico es obligatorio' });
    email(schemaPath.email, { message: 'Ingresá un correo electrónico válido' });
    required(schemaPath.telefono, { message: 'El teléfono es obligatorio' });
    validate(schemaPath.password, ({ value }) => {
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

  public async onSubmit(event?: Event): Promise<void> {
    event?.preventDefault();
    await submit(this.clienteForm, async () => {
      // Al editar no se manda la contraseña
      const { password, ...cliente } = this.cliente();
      this.guardado.emit(this.pedirPassword() ? { ...cliente, password } : cliente);
    });
  }

  public onCancel(): void {
    this.cancelado.emit();
  }
}