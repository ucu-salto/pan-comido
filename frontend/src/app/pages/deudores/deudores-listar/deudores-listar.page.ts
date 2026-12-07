import { DatePipe } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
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
  IonInput,
  IonRow,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { DeudoresService, PedidoDeuda } from '../../../services/api/services/api/deudores.service';

@Component({
  selector: 'app-deudores-listar',
  templateUrl: './deudores-listar.page.html',
  styleUrls: ['./deudores-listar.page.scss'],
  imports: [
    IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonGrid, IonRow, IonCol, IonInput, IonSelect, IonSelectOption, IonButton,
    RouterLink, DatePipe,
  ],
})
export class DeudoresListarPage {
  private deudoresService = inject(DeudoresService);

  public filtroCliente = signal('');
  public filtroEstado = signal('todos');
  public filtroFecha = signal('');

  private deudoresResource = resource({
    loader: async (): Promise<PedidoDeuda[]> => {
      // TEMPORAL: datos de ejemplo. Volver a `return this.deudoresService.getDeudores();`
      return [
        { id_pedido: 1, id_cliente: 1, importe: 1200, saldo: 1200, fecha_entrega: '2026-12-06T09:00:00.000Z', fecha_entregado: null },
        { id_pedido: 2, id_cliente: 2, importe: 800, saldo: 350, fecha_entrega: '2026-12-08T14:30:00.000Z', fecha_entregado: null },
        { id_pedido: 3, id_cliente: 1, importe: 2500, saldo: 900, fecha_entrega: '2026-12-10T11:00:00.000Z', fecha_entregado: null },
        { id_pedido: 4, id_cliente: 3, importe: 450, saldo: 450, fecha_entrega: '2026-12-12T16:00:00.000Z', fecha_entregado: null },
      ];
    },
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

  public estado(pedido: PedidoDeuda): string {
    return pedido.saldo >= pedido.importe ? 'Impago' : 'Pago parcial';
  }

  public cambiarCliente(evento: Event) {
    this.filtroCliente.set(String((evento as CustomEvent).detail.value ?? ''));
  }

  public cambiarEstado(evento: Event) {
    this.filtroEstado.set(String((evento as CustomEvent).detail.value ?? 'todos'));
  }

  public cambiarFecha(evento: Event) {
    this.filtroFecha.set(String((evento as CustomEvent).detail.value ?? ''));
  }
}