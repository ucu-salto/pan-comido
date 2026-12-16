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
  IonIcon,
  IonInput,
  IonRow,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cashOutline, eyeOutline } from 'ionicons/icons';
import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { DeudoresService, PedidoDeuda } from '../../../services/api/services/api/deudores.service';
import type { PdfDatoCabecera } from '../../../services/api/services/api/pdf.service';

interface ClienteDeudor {
  id_cliente: number;
  nombre: string;
  username: string;
  telefono: string;
  pedidos: PedidoDeuda[];
  pedidoMasAntiguo: PedidoDeuda;
  importeTotal: number;
  pagadoTotal: number;
  pagadoPedidoMasAntiguo: number;
  deudaTotal: number;
  estado: 'Impago' | 'Pago parcial';
}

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
    IonButton,
    IonBadge,
    IonIcon,
    RouterLink,
    DatePipe,
    PdfFormComponent,
  ],
})
export class DeudoresListarPage {
  private deudoresService = inject(DeudoresService);
  private clientesService = inject(ClientesService);

  public filtroCliente = signal('');

  constructor() {
    addIcons({ eyeOutline, cashOutline });
  }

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
    const lista = this.clientesResource.hasValue() ? this.clientesResource.value() : [];
    for (const c of lista) {
      mapa.set(Number(c.id_cliente), c);
    }
    return mapa;
  });

  public deudores = computed<ClienteDeudor[]>(() => {
    const lista = this.deudoresResource.hasValue() ? this.deudoresResource.value() : [];
    const busqueda = this.filtroCliente().trim().toLowerCase();
    const mapaClientes = this.clientesPorId();
    const agrupados = new Map<number, PedidoDeuda[]>();

    for (const pedido of lista) {
      const idCliente = Number(pedido.id_cliente);
      const actuales = agrupados.get(idCliente) ?? [];
      actuales.push(pedido);
      agrupados.set(idCliente, actuales);
    }

    const resultado: ClienteDeudor[] = [];

    for (const [id_cliente, pedidos] of agrupados.entries()) {
      const cliente = mapaClientes.get(id_cliente);
      const nombre = cliente?.nombre ?? `Cliente #${id_cliente}`;
      const username = cliente?.username ?? '';

      if (busqueda) {
        const coincideNombre = nombre.toLowerCase().includes(busqueda);
        const coincideUsuario = username.toLowerCase().includes(busqueda);
        if (!coincideNombre && !coincideUsuario) {
          continue;
        }
      }

      const pedidosOrdenados = [...pedidos].sort((a, b) => {
        const fechaA = a.fecha_entrega ? new Date(a.fecha_entrega).getTime() : 0;
        const fechaB = b.fecha_entrega ? new Date(b.fecha_entrega).getTime() : 0;
        if (fechaA !== fechaB) return fechaA - fechaB;
        return Number(a.id_pedido) - Number(b.id_pedido);
      });

      const pedidoMasAntiguo = pedidosOrdenados[0];
      const importeTotal = pedidosOrdenados.reduce((acc, p) => acc + Number(p.importe), 0);
      const deudaTotal = pedidosOrdenados.reduce((acc, p) => acc + Number(p.saldo), 0);
      const pagadoTotal = Math.max(0, importeTotal - deudaTotal);
      const pagadoPedidoMasAntiguo = Math.max(
        0,
        Number(pedidoMasAntiguo.importe) - Number(pedidoMasAntiguo.saldo),
      );
      const estado: 'Impago' | 'Pago parcial' = pagadoTotal > 0 ? 'Pago parcial' : 'Impago';

      resultado.push({
        id_cliente,
        nombre,
        username,
        telefono: cliente?.telefono ?? '-',
        pedidos: pedidosOrdenados,
        pedidoMasAntiguo,
        importeTotal,
        pagadoTotal,
        pagadoPedidoMasAntiguo,
        deudaTotal,
        estado,
      });
    }

    return resultado.sort((a, b) => a.id_cliente - b.id_cliente);
  });

  public totalDeuda = computed<number>(() =>
    this.deudores().reduce((acc, d) => acc + d.deudaTotal, 0),
  );

  public datosCabeceraPdf = computed<PdfDatoCabecera[]>(() => [
    { etiqueta: 'Clientes deudores', valor: this.deudores().length },
    { etiqueta: 'Deuda total', valor: `$${this.totalDeuda()}` },
    {
      etiqueta: 'Filtro cliente',
      valor: this.filtroCliente().trim() ? this.filtroCliente().trim() : 'Todos',
    },
  ]);

  public filasDeudoresPdf = computed<(string | number)[][]>(() =>
    this.deudores().map((deudor) => {
      const cliente = this.clientesPorId().get(deudor.id_cliente);
      const fechaUltimoPedido = cliente?.ultimo_pedido
        ? new Date(cliente.ultimo_pedido).toLocaleDateString('es-UY')
        : 'Sin pedidos';
      const fechaUltimoPago = cliente?.ultimo_pago
        ? new Date(cliente.ultimo_pago).toLocaleDateString('es-UY')
        : 'Sin pagos';

      return [
        `#${deudor.id_cliente} - ${deudor.nombre}`,
        deudor.telefono,
        fechaUltimoPedido,
        `$${deudor.importeTotal}`,
        `$${deudor.pagadoTotal}`,
        deudor.pedidos.length,
        `$${deudor.deudaTotal}`,
        fechaUltimoPago,
      ];
    }),
  );

  public getEstiloEstado(deudor: ClienteDeudor): Record<string, string> {
    if (deudor.estado === 'Impago') {
      return { '--background': '#dc2626', '--color': '#ffffff' };
    }
    return { '--background': '#f97316', '--color': '#ffffff' };
  }

  public cambiarCliente(evento: Event): void {
    this.filtroCliente.set(String((evento as CustomEvent).detail.value ?? ''));
  }
}