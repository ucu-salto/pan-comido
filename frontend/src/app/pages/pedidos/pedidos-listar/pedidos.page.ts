import { Component, computed, inject, resource, signal } from '@angular/core';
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
  IonItem,
  IonList,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
} from '@ionic/angular';
import { PedidosService } from '../../../services/api/pedidos.service';
import { RouterLink } from '@angular/router';
import type { Pedido } from '../../../models/pedidos-models';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonGrid,
    IonItem,
    IonList,
    IonRow,
    IonCol,
    IonButton,
    RouterLink,
    IonSelect,
    IonSelectOption,
    IonText,
  ],
})
export class PedidosPage {
  private pedidosService = inject(PedidosService);

  public filtroVista = signal<'hoy' | 'futuros'>('hoy');

  public pedidosResource = resource({
    loader: async () => {
      const pedidos = await this.pedidosService.getAll();
      return pedidos;
    },
  });

  public pedidosDelDia = computed(() => {
    const hoy = new Date();
    return (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);
      return (
        !Number.isNaN(entrega.getTime()) &&
        entrega.getFullYear() === hoy.getFullYear() &&
        entrega.getMonth() === hoy.getMonth() &&
        entrega.getDate() === hoy.getDate()
      );
    });
  });

  public pedidosFuturos = computed(() => {
    const hoy = new Date();
    const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    return (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);
      return !Number.isNaN(entrega.getTime()) && entrega >= manana;
    });
  });

  public pedidosVisibles = computed(() =>
    this.filtroVista() === 'hoy' ? this.pedidosDelDia() : this.pedidosFuturos(),
  );

  public unidadesTotales = computed(() =>
    this.pedidosVisibles().reduce(
      (total, pedido) => total + pedido.productos.reduce((subtotal, producto) => subtotal + producto.cantidad, 0),
      0,
    ),
  );

  public pagosRegistrados = computed(
    () => this.pedidosVisibles().filter((pedido) => pedido.importe > pedido.saldo).length,
  );

  public pendientesPago = computed(() => this.pedidosVisibles().filter((pedido) => pedido.saldo > 0).length);

  public cambiarVista(valor: unknown): void {
    if (valor === 'hoy' || valor === 'futuros') {
      this.filtroVista.set(valor);
    }
  }

  public fechaEntrega(fecha: string): string {
    if (this.filtroVista() === 'hoy') {
      return new Intl.DateTimeFormat('es-UY', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(fecha));
    }

    return new Intl.DateTimeFormat('es-UY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(fecha));
  }

  public detallePedido(pedido: Pedido): string {
    return pedido.productos.map((producto) => `Producto #${producto.id_producto} x${producto.cantidad}`).join(', ');
  }

  public estadoPedido(pedido: Pedido): string {
    return pedido.fecha_entregado ? 'ENTREGADO' : 'ELABORACIÓN';
  }

  public estadoPago(pedido: Pedido): string {
    if (pedido.saldo <= 0) {
      return 'Pago';
    }
    return pedido.importe > pedido.saldo ? 'Parcial' : 'Impago';
  }
}
