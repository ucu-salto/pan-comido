import { DatePipe, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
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
import { arrowBackOutline, createOutline } from 'ionicons/icons';

import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import type { Cliente } from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import { PagosService } from '../../../services/api/services/api/pagos.service';

interface PedidoConPago extends Pedido {
  deudor: number;
  estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO';
}

@Component({
  selector: 'app-clientes-ver',
  templateUrl: './clientes-ver.page.html',
  styleUrls: ['./clientes-ver.page.scss'],
  imports: [
    DatePipe,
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
    PdfFormComponent,
  ],
})
export class ClientesVerPage implements ViewWillEnter {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private clientesService = inject(ClientesService);
  private pedidosService = inject(PedidosService);
  private pagosService = inject(PagosService);

  public cliente = signal<Cliente | null>(null);
  public pedidos = signal<PedidoConPago[]>([]);

  public filasPedidosPdf = computed<(string | number)[][]>(() =>
    this.pedidos().map((p) => [
      `#${p.id_pedido}`,
      p.estado,
      `$${p.deudor}`,
      p.estadoPago,
      p.fecha_creacion ? new Date(p.fecha_creacion).toLocaleDateString('es-UY') : '-',
      p.fecha_entrega ? new Date(p.fecha_entrega).toLocaleDateString('es-UY') : '-',
    ]),
  );

  constructor() {
    addIcons({ arrowBackOutline, createOutline });
  }

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id_cliente');
    if (id) {
      const data = await this.clientesService.getById(id);
      this.cliente.set(data);

      try {
        const todosLosPedidos = await this.pedidosService.getAll();
        const pedidosCliente = todosLosPedidos.filter(
          (p) => Number(p.id_cliente) === Number(id),
        );

        const pedidosConDetalle = await Promise.all(
          pedidosCliente.map(async (p): Promise<PedidoConPago> => {
            let totalPagado = 0;
            try {
              const pagos = await this.pagosService.getByPedido(String(p.id_pedido));
              totalPagado = pagos.reduce((acc, pago) => acc + Number(pago.importe), 0);
            } catch {
              totalPagado = 0;
            }

            const importeTotal = Number(p.importe) || 0;
            const deudor = Math.max(0, importeTotal - totalPagado);
            const estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO' =
              deudor === 0 ? 'PAGADO' : totalPagado > 0 ? 'PAGO PARCIAL' : 'IMPAGO';

            return {
              ...p,
              deudor,
              estadoPago,
            };
          }),
        );

        this.pedidos.set(pedidosConDetalle);
      } catch {
        this.pedidos.set([]);
      }
    }
  }

  public getEstiloEstadoPago(
    estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO',
  ): Record<string, string> {
    if (estadoPago === 'IMPAGO') {
      return { '--background': '#dc2626', '--color': '#ffffff' };
    }
    if (estadoPago === 'PAGO PARCIAL') {
      return { '--background': '#f97316', '--color': '#ffffff' };
    }
    return { '--background': '#16a34a', '--color': '#ffffff' };
  }

  public volver() {
    this.location.back();
  }
}