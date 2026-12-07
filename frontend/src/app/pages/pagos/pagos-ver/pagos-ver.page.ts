import { DatePipe } from '@angular/common';
import { Component, inject, input, resource } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
} from '@ionic/angular';
import { Pago, PagosService } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-ver',
  templateUrl: './pagos-ver.page.html',
  styleUrls: ['./pagos-ver.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    DatePipe,
  ],
})
export class PagosVerPage {
  public id_pedido = input.required<string>();
  public numero_pago = input.required<string>();

  private pagosService = inject(PagosService);
  private router = inject(Router);

  public pagoResource = resource({
    params: () => {
      const idPedido = this.id_pedido();
      const numPago = this.numero_pago();
      if (!idPedido || !numPago) return undefined;
      return { idPedido, numPago: Number(numPago) };
    },
    loader: async ({ params }): Promise<Pago | undefined> => {
      return this.pagosService.getByNumero(params.idPedido, params.numPago);
    },
  });

  public volver(): void {
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }
}