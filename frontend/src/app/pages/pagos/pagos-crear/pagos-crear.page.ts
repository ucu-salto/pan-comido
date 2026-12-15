import { Location } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { PagoFormComponent } from '../../../component/pago-form/pago-form.form';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { ErrorService } from '../../../services/notification/error.service';
import { PedidosService } from '../../../services/api/pedidos.service';
import { PagoInput, PagosService } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-crear',
  templateUrl: './pagos-crear.page.html',
  styleUrls: ['./pagos-crear.page.scss'],
  imports: [IonContent, PagoFormComponent],
})
export class PagosCrearPage {
  public id_pedido = input.required<string>();

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly pagosService = inject(PagosService);
  private readonly pedidosService = inject(PedidosService);
  private readonly errorService = inject(ErrorService);

  public pagoVacio: PagoInput = {
    importe: 0,
    metodo_pago: 'EFECTIVO',
    id_usuario: 1,
  };

  public async handleGuardar(pago: PagoInput): Promise<void> {
    try {
      const pedido = await this.pedidosService.getById(Number(this.id_pedido()));
      if (!pedido) {
        throw new Error('No se encontró el pedido seleccionado');
      }
      await this.pagosService.createByCliente(pedido.id_cliente, pago);
    } catch (error) {
      if (error instanceof Error) {
        this.errorService.addErrorFromError(error);
      } else {
        this.errorService.addNotification(
          NOTIFICATION_TYPES.ERROR,
          'No se pudo registrar el pago por un error inesperado.',
        );
      }
      return;
    }

    this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Pago registrado correctamente');
    await this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }

  public handleCancelar(): void {
    this.location.back();
  }
}
