import { DatePipe, Location } from '@angular/common';
import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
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
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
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
    IonBadge,
    RouterLink,
    DatePipe,
  ],
})
export class PagosListarPage {
  public id_pedido = input.required<string>();

  private pagosService = inject(PagosService);
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private location = inject(Location);

  public pedidoResource = resource({
    params: () => {
      const id = this.id_pedido();
      if (!id) return undefined;
      return { id: Number(id) };
    },
    loader: async ({ params }): Promise<Pedido | undefined> => {
      const pedidos = await this.pedidosService.getAll();
      return pedidos.find((p) => Number(p.id_pedido) === params.id);
    },
  });

  public clienteResource = resource({
    params: () => {
      const idCliente = this.pedidoResource.value()?.id_cliente;
      if (!idCliente) return undefined;
      return { idCliente: String(idCliente) };
    },
    loader: async ({ params }): Promise<Cliente> => {
      return this.clientesService.getById(params.idCliente);
    },
  });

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

  public totalPagado = computed<number>(() =>
    (this.pagosResource.value() ?? []).reduce((acc, p) => acc + Number(p.importe), 0),
  );

  public saldoPendiente = computed<number>(() => {
    const importePedido = Number(this.pedidoResource.value()?.importe ?? 0);
    return Math.max(0, importePedido - this.totalPagado());
  });

  public estadoPagoPedido = computed<'IMPAGO' | 'PAGO PARCIAL' | 'PAGO'>(() => {
    if (this.saldoPendiente() === 0) return 'PAGO';
    if (this.totalPagado() > 0) return 'PAGO PARCIAL';
    return 'IMPAGO';
  });

  ionViewWillEnter(): void {
    this.pedidoResource.reload();
    this.pagosResource.reload();
  }

  public getEstiloEstadoPago(estado: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGO'): Record<string, string> {
    if (estado === 'IMPAGO') {
      return { '--background': '#dc2626', '--color': '#ffffff' };
    }
    if (estado === 'PAGO PARCIAL') {
      return { '--background': '#f97316', '--color': '#ffffff' };
    }
    return { '--background': '#16a34a', '--color': '#ffffff' };
  }

  public async handleEliminar(numero_pago: number): Promise<void> {
    await this.pagosService.delete(this.id_pedido(), numero_pago);
    this.pedidoResource.reload();
    this.pagosResource.reload();
  }

  public volver(): void {
    this.location.back();
  }
}