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
    RouterLink,
    DatePipe,
  ],
})
export class DeudoresListarPage {
  private deudoresService = inject(DeudoresService);

  public filtroCliente = signal('');
  public filtroEstado = signal('todos');
  public filtroFecha = signal('');

  private deudoresResource = resource({
    loader: async (): Promise<PedidoDeuda[]> => {
      return this.deudoresService.getDeudores();
    },
  });

  ionViewWillEnter(): void {
    this.deudoresResource.reload();
  }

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