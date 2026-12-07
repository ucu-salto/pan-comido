import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { form, min, required } from '@angular/forms/signals';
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
import { NOTIFICATION_TYPES } from '../../models/notifications';
import { ErrorService } from '../../services/notification/error.service';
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
  private readonly errorService = inject(ErrorService);

  public titulo = input('Pago');
  public pagoInicial = input.required<PagoInput>();

  public guardado = output<PagoInput>();
  public cancelado = output<void>();

  public pago = linkedSignal<PagoInput>(() => this.pagoInicial());
  public pagoForm = form(this.pago, (schemaPath) => {
    required(schemaPath.importe, { message: 'El importe es obligatorio' });
    min(schemaPath.importe, 0.01, { message: 'El importe debe ser mayor a 0' });
    required(schemaPath.metodo_pago, { message: 'El método de pago es obligatorio' });
    required(schemaPath.id_usuario, { message: 'El ID de usuario es obligatorio' });
    min(schemaPath.id_usuario, 1, { message: 'El ID de usuario debe ser mayor a 0' });
  });

  public cambiar(campo: 'importe' | 'id_usuario', evento: Event) {
    const valor = Number((evento as CustomEvent).detail.value) || 0;
    this.pago.update((p) => ({ ...p, [campo]: valor }));
    this.pagoForm[campo]().markAsTouched();
  }

  public cambiarMetodo(evento: Event) {
    const valor = (evento as CustomEvent).detail.value as MetodoPago;
    this.pago.update((p) => ({ ...p, metodo_pago: valor }));
    this.pagoForm.metodo_pago().markAsTouched();
  }

  public handleGuardar() {
    const formState = this.pagoForm();
    formState.markAsTouched();
    if (formState.invalid()) {
      for (const error of formState.errorSummary()) {
        this.errorService.addNotification(
          NOTIFICATION_TYPES.ERROR,
          error.message ?? 'El formulario de pago contiene un dato inválido',
        );
      }
      return;
    }

    this.guardado.emit(this.pago());
  }

  public handleCancelar() {
    this.cancelado.emit();
  }
}