import { DatePipe } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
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
  IonInput,
  IonRow,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { DeudoresService, PedidoDeuda } from '../../../services/api/services/api/deudores.service';
import type { PdfDatoCabecera } from '../../../services/api/services/api/pdf.service';

@Component({
  selector: 'app-deudores-listar',
  templateUrl: './deudores-listar.page.html',
  styleUrls: ['./deudores-listar.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonBadge,
    RouterLink,
    DatePipe,
    PdfFormComponent,
  ],
})
export class DeudoresListarPage {
  private deudoresService = inject(DeudoresService);
  private clientesService = inject(ClientesService);

  public filtroCliente = signal('');
  public filtroEstado = signal('todos');
  public filtroFecha = signal('');

  private deudoresResource = resource({
    loader: async (): Promise<PedidoDeuda[]> => {
      return this.deudoresService.getDeudores();
    },
  });

  private clientesResource = resource({
    loader: async (): Promise<Cliente[]> => {
      try {
        return await this.clientesService.getAll();
      } catch {
        return [];
      }
    },
  });

  ionViewWillEnter(): void {
    this.deudoresResource.reload();
    this.clientesResource.reload();
  }

  public clientesPorId = computed(() => {
    const mapa = new Map<number, Cliente>();
    for (const c of this.clientesResource.value() ?? []) {
      mapa.set(Number(c.id_cliente), c);
    }
    return mapa;
  });

  public deudores = computed<PedidoDeuda[]>(() => {
    const lista = this.deudoresResource.hasValue() ? this.deudoresResource.value() : [];
    const cliente = this.filtroCliente();
    const estado = this.filtroEstado();
    const fecha = this.filtroFecha();

    return lista.filter((p) => {
      if (cliente && p.id_cliente !== Number(cliente)) return false;
      if (estado === 'impago' && p.saldo < p.importe) return false;
      if (estado === 'parcial' && p.saldo >= p.importe) return false;
      if (fecha && p.fecha_entrega.slice(0, 10) > fecha) return false;
      return true;
    });
  });

  public totalDeuda = computed<number>(() =>
    this.deudores().reduce((acc, p) => acc + Number(p.saldo), 0),
  );

  public datosCabeceraPdf = computed<PdfDatoCabecera[]>(() => [
    { etiqueta: 'Pedidos con deuda', valor: this.deudores().length },
    { etiqueta: 'Deuda total', valor: `$${this.totalDeuda()}` },
    {
      etiqueta: 'Filtro cliente',
      valor: this.filtroCliente() ? `#${this.filtroCliente()}` : 'Todos',
    },
    {
      etiqueta: 'Filtro estado',
      valor:
        this.filtroEstado() === 'todos'
          ? 'Todos'
          : this.filtroEstado() === 'impago'
            ? 'Impago'
            : 'Pago parcial',
    },
  ]);

  public filasDeudoresPdf = computed<(string | number)[][]>(() =>
    this.deudores().map((pedido) => {
      const cliente = this.clientesPorId().get(Number(pedido.id_cliente));
      const etiquetaCliente = cliente
        ? `#${pedido.id_cliente} - ${cliente.nombre}`
        : `Cliente #${pedido.id_cliente}`;

      return [
        `#${pedido.id_pedido}`,
        etiquetaCliente,
        cliente?.telefono ?? '-',
        `$${pedido.importe}`,
        `$${pedido.saldo}`,
        this.estado(pedido).toUpperCase(),
        pedido.fecha_entrega ? new Date(pedido.fecha_entrega).toLocaleDateString('es-UY') : '-',
      ];
    }),
  );

  public nombreCliente(id_cliente: number): string {
    const cliente = this.clientesPorId().get(Number(id_cliente));
    return cliente ? `Cliente #${id_cliente} - ${cliente.nombre}` : `Cliente #${id_cliente}`;
  }

  public estado(pedido: PedidoDeuda): string {
    if (pedido.saldo <= 0) return 'Pago';
    return pedido.saldo >= pedido.importe ? 'Impago' : 'Pago parcial';
  }

  public getEstiloEstado(pedido: PedidoDeuda): Record<string, string> {
    if (pedido.saldo <= 0) {
      return { '--background': '#16a34a', '--color': '#ffffff' };
    }
    if (pedido.saldo >= pedido.importe) {
      return { '--background': '#dc2626', '--color': '#ffffff' };
    }
    return { '--background': '#f97316', '--color': '#ffffff' };
  }

  public cambiarCliente(evento: Event): void {
    this.filtroCliente.set(String((evento as CustomEvent).detail.value ?? ''));
  }

  public cambiarEstado(evento: Event): void {
    this.filtroEstado.set(String((evento as CustomEvent).detail.value ?? 'todos'));
  }

  public cambiarFecha(evento: Event): void {
    this.filtroFecha.set(String((evento as CustomEvent).detail.value ?? ''));
  }
}