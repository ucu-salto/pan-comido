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
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { MetodoPago, PagoInput } from '../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pago-form',
  templateUrl: './pago-form.form.html',
  styleUrls: ['./pago-form.form.scss'],
  imports: [
    IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonGrid, IonRow, IonCol, IonInput, IonSelect, IonSelectOption, IonButton,
  ],
})
export class PagoFormForm {
  public titulo = input('Pago');
  public pagoInicial = input.required<PagoInput>();

  public guardado = output<PagoInput>();
  public cancelado = output<void>();

  public pago = linkedSignal<PagoInput>(() => this.pagoInicial());

  public cambiar(campo: 'importe' | 'id_usuario', evento: Event) {
    const valor = Number((evento as CustomEvent).detail.value) || 0;
    this.pago.update((p) => ({ ...p, [campo]: valor }));
  }

  public cambiarMetodo(evento: Event) {
    const valor = (evento as CustomEvent).detail.value as MetodoPago;
    this.pago.update((p) => ({ ...p, metodo_pago: valor }));
  }

  public handleGuardar() {
    this.guardado.emit(this.pago());
  }

  public handleCancelar() {
    this.cancelado.emit();
  }
}