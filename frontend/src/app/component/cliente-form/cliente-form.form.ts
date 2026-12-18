import { Component, input, linkedSignal, output } from '@angular/core';
import { email, form, required, submit, FormField } from '@angular/forms/signals';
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

  public guardado = output<Cliente>();
  public cancelado = output<void>();

  public cliente = linkedSignal<Cliente>(() => ({ ...this.clienteInicial() }));

  public clienteForm = form(this.cliente, (schemaPath) => {
    required(schemaPath.nombre, { message: 'El nombre es obligatorio' });
    required(schemaPath.username, { message: 'El nombre de usuario es obligatorio' });
    required(schemaPath.email, { message: 'El correo electrónico es obligatorio' });
    email(schemaPath.email, { message: 'Ingresá un correo electrónico válido' });
    required(schemaPath.telefono, { message: 'El teléfono es obligatorio' });
  });

  public async onSubmit(event?: Event): Promise<void> {
    event?.preventDefault();
    await submit(this.clienteForm, async () => {
      this.guardado.emit(this.cliente());
    });
  }

  public onCancel(): void {
    this.cancelado.emit();
  }
}