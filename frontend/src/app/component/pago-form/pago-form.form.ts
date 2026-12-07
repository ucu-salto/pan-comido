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
  IonNote,
  IonRow,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { NOTIFICATION_TYPES } from '../../models/notifications';
import { ErrorService } from '../../services/notification/error.service';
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
  private readonly errorService = inject(ErrorService);
  protected readonly Number = Number;

  public titulo = input('Pago');
  public pagoInicial = input.required<PagoInput>();

  public guardado = output<PagoInput>();
  public cancelado = output<void>();

  public pago = linkedSignal<PagoInput>(() => ({ ...this.pagoInicial() }));
  public pagoForm = form(this.pago, (schemaPath) => {
    required(schemaPath.importe, { message: 'El importe es obligatorio' });
    min(schemaPath.importe, 0.01, { message: 'El importe debe ser mayor a 0' });
    required(schemaPath.metodo_pago, { message: 'El método de pago es obligatorio' });
    required(schemaPath.id_usuario, { message: 'El ID de usuario es obligatorio' });
    min(schemaPath.id_usuario, 1, { message: 'El ID de usuario debe ser mayor a 0' });
  });

  public handleGuardar(event?: Event): void {
    event?.preventDefault();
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

  public handleCancelar(): void {
    this.cancelado.emit();
  }
}

export { PagoFormComponent as PagoFormForm };
