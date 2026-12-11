import { DatePipe, Location } from '@angular/common';
import { Component, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonRow,
} from '@ionic/angular';
import { Pago, PagosService } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-listar',
  templateUrl: './pagos-listar.page.html',
  styleUrls: ['./pagos-listar.page.scss'],
  imports: [
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    RouterLink,
    DatePipe,
  ],
})
export class PagosListarPage {
  public id_pedido = input.required<string>();

  private pagosService = inject(PagosService);
  private location = inject(Location);

  public pagosResource = resource({
    params: () => {
      const id = this.id_pedido();
      if (!id) return undefined;
      return { id };
    },
    loader: async ({ params }): Promise<Pago[]> => {
      return this.pagosService.getByPedido(params.id);
    },
  });

  ionViewWillEnter(): void {
    this.pagosResource.reload();
  }

  public async handleEliminar(numero_pago: number): Promise<void> {
    await this.pagosService.delete(this.id_pedido(), numero_pago);
    this.pagosResource.reload();
  }

  public volver(): void {
    this.location.back();
  }
}