import { Component, input, linkedSignal, output } from '@angular/core';
import { form, min, required, submit } from '@angular/forms/signals';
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
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { PagoInput } from '../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pago-form',
  templateUrl: './pago-form.form.html',
  styleUrls: ['./pago-form.form.scss'],
  imports: [
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonNote,
  ],
})
export class PagoFormComponent {
  protected readonly Number = Number;

  public titulo = input('Pago');
  public pagoInicial = input.required<PagoInput>();

  public guardado = output<PagoInput>();
  public cancelado = output<void>();

  public pago = linkedSignal<PagoInput>(() => ({ ...this.pagoInicial() }));

  public pagoForm = form(this.pago, (schema) => {
    min(schema.importe, 1, { message: 'El importe debe ser mayor a 0' });
    required(schema.metodo_pago, { message: 'Seleccioná un método de pago' });
    min(schema.id_usuario, 1, { message: 'El ID de usuario es obligatorio' });
  });

  public async handleGuardar(event?: Event): Promise<void> {
    event?.preventDefault();
    await submit(this.pagoForm, async () => {
      this.guardado.emit(this.pago());
    });
  }

  public handleCancelar(): void {
    this.cancelado.emit();
  }
}