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
  IonIcon,
  IonRow,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  cashOutline,
  createOutline,
  eyeOutline,
  trashOutline,
} from 'ionicons/icons';
import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { Pago, PagosService } from '../../../services/api/services/api/pagos.service';
import type { PdfDatoCabecera } from '../../../services/api/services/api/pdf.service';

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
    IonIcon,
    RouterLink,
    DatePipe,
    PdfFormComponent,
  ],
})
export class PagosListarPage {
  public id_pedido = input.required<string>();

  private pagosService = inject(PagosService);
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private location = inject(Location);

  constructor() {
    addIcons({
      arrowBackOutline,
      cashOutline,
      eyeOutline,
      createOutline,
      trashOutline,
    });
  }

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

  public datosClientePdf = computed<PdfDatoCabecera[]>(() => {
    const c = this.clienteResource.value();
    if (!c) return [];
    return [
      { etiqueta: 'ID Cliente', valor: `#${c.id_cliente}` },
      { etiqueta: 'Nombre', valor: c.nombre },
      { etiqueta: 'Usuario', valor: `@${c.username}` },
      { etiqueta: 'Email', valor: c.email },
      { etiqueta: 'Teléfono', valor: c.telefono },
      { etiqueta: 'Saldo actual', valor: `$${c.saldo}` },
      {
        etiqueta: 'Último pedido',
        valor: c.ultimo_pedido ? new Date(c.ultimo_pedido).toLocaleString('es-UY') : 'Sin pedidos',
      },
      {
        etiqueta: 'Último pago',
        valor: c.ultimo_pago ? new Date(c.ultimo_pago).toLocaleString('es-UY') : 'Sin pagos',
      },
    ];
  });

  public filasPagosPdf = computed<(string | number)[][]>(() => {
    const pedido = this.pedidoResource.value();
    const pagos = this.pagosResource.value() ?? [];
    if (!pedido) return [];

    return pagos.map((pago) => [
      `#${pago.numero_pago}`,
      pago.fecha ? new Date(pago.fecha).toLocaleDateString('es-UY') : '-',
      `$${pago.importe}`,
      pago.metodo_pago,
      `#${pago.id_usuario}`,
      `#${pedido.id_pedido}`,
      pedido.estado,
      `$${pedido.importe}`,
      pedido.fecha_entrega ? new Date(pedido.fecha_entrega).toLocaleDateString('es-UY') : '-',
      this.estadoPagoPedido(),
    ]);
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