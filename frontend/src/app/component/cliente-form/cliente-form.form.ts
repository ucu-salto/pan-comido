import { Component, input, linkedSignal, output } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonGrid,
  IonInput,
  IonRow,
} from '@ionic/angular';
import { Cliente } from '../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-cliente-form',
  templateUrl: './cliente-form.form.html',
  styleUrls: ['./cliente-form.form.scss'],
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol, IonInput, IonButton],
})
export class ClienteFormForm {
  public titulo = input('Cliente');
  public mostrarSaldo = input(false);
  public clienteInicial = input.required<Cliente>();

  public guardado = output<Cliente>();
  public cancelado = output<void>();

  // copia editable: se reinicia cuando cambia clienteInicial
  public cliente = linkedSignal<Cliente>(() => this.clienteInicial());

  public cambiar(campo: 'nombre' | 'username' | 'email' | 'telefono', evento: Event) {
    const valor = (evento as CustomEvent).detail.value ?? '';
    this.cliente.update((c) => ({ ...c, [campo]: valor }));
  }

  public handleGuardar() {
    this.guardado.emit(this.cliente());
  }

  public handleCancelar() {
    this.cancelado.emit();
  }
}