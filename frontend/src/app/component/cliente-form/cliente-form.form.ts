import { Component, input, linkedSignal, output } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonGrid,
  IonInput,
  IonNote,
  IonRow,
} from '@ionic/angular';

// Mantené la ruta de importación de Cliente que ya te funciona en tu proyecto
import type { Cliente } from '../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-cliente-form',
  templateUrl: './cliente-form.form.html',
  styleUrls: ['./cliente-form.form.scss'],
  imports: [
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonButton,
    IonNote,
  ],
})
export class ClienteFormForm {
  public titulo = input('Cliente');
  public mostrarSaldo = input(false);
  public clienteInicial = input.required<Cliente>();

  public guardado = output<Cliente>();
  public cancelado = output<void>();

  // Copia editable reactiva: se reinicia automáticamente cuando llega clienteInicial en Editar
  public cliente = linkedSignal<Cliente>(() => ({ ...this.clienteInicial() }));

  // Signal Form con esquema de validación
  public clienteForm = form(this.cliente, (schema) => {
    required(schema.nombre, { message: 'El nombre es obligatorio' });
    required(schema.username, { message: 'El username es obligatorio' });
    required(schema.email, { message: 'El email es obligatorio' });
    email(schema.email, { message: 'Ingresá un email válido' });
    required(schema.telefono, { message: 'El teléfono es obligatorio' });
  });

  public async handleGuardar(event?: Event) {
    event?.preventDefault();
    await submit(this.clienteForm, async () => {
      this.guardado.emit(this.cliente());
    });
  }

  public handleCancelar() {
    this.cancelado.emit();
  }
}