import { DatePipe } from '@angular/common';
import { Component, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  selector: 'app-pagos-listar',
  templateUrl: './pagos-listar.page.html',
  styleUrls: ['./pagos-listar.page.scss'],
  imports: [
    IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle,
    IonCardContent, IonButton, RouterLink, DatePipe,
  ],
})
export class PagosListarPage {
  public id_pedido = input.required<string>();

  private pagosService = inject(PagosService);

  public pagosResource = resource({
    params: () => {
      const id = this.id_pedido();
      if (!id) return undefined;
      return { id };
    },
loader: async () => [
  /// datos de prueba: volver a escribir return this.pagosService.getByPedido(params.id);
  { id_pedido: 1, numero_pago: 1, importe: 500, fecha: '2026-12-01T10:00:00.000Z', metodo_pago: 'EFECTIVO', id_usuario: 1 },
  { id_pedido: 1, numero_pago: 2, importe: 300, fecha: '2026-12-03T15:30:00.000Z', metodo_pago: 'DEBITO', id_usuario: 1 },
  ] as Pago[],
  });
}