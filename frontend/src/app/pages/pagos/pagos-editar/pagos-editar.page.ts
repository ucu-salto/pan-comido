import { Component, computed, inject, input, resource } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { PagoFormComponent } from '../../../component/pago-form/pago-form.form';
import { PagoInput, PagosService } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-editar',
  templateUrl: './pagos-editar.page.html',
  styleUrls: ['./pagos-editar.page.scss'],
  imports: [IonContent, PagoFormComponent],
})
export class PagosEditarPage {
  public id_pedido = input.required<string>();
  public numero_pago = input.required<string>();

  private pagosService = inject(PagosService);
  private router = inject(Router);

  private pagoVacio: PagoInput = {
    importe: 0,
    metodo_pago: 'EFECTIVO',
    id_usuario: 1,
  };

  private pagoResource = resource({
    params: () => {
      const idPedido = this.id_pedido();
      const numPago = this.numero_pago();
      if (!idPedido || !numPago) return undefined;
      return { idPedido, numPago: Number(numPago) };
    },
    loader: async ({ params }) => {
      const pago = await this.pagosService.getByNumero(params.idPedido, params.numPago);
      if (!pago) return this.pagoVacio;
      return {
        importe: pago.importe,
        metodo_pago: pago.metodo_pago,
        id_usuario: pago.id_usuario ?? 1,
      };
    },
  });

  public pagoInicial = computed<PagoInput>(() => this.pagoResource.value() ?? this.pagoVacio);

  public async handleGuardar(pagoEditado: PagoInput): Promise<void> {
    await this.pagosService.update(this.id_pedido(), Number(this.numero_pago()), pagoEditado);
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }

  public handleCancelar(): void {
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }
}