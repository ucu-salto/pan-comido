import { Component, computed, inject, resource } from '@angular/core';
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
  ],
})
export class PedidosPage {
  private pedidosService = inject(PedidosService);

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

  public unidadesTotales = computed(() =>
    this.pedidosDelDia().reduce(
      (total, pedido) => total + pedido.productos.reduce((subtotal, producto) => subtotal + producto.cantidad, 0),
      0,
    ),
  );

  public pagosRegistrados = computed(
    () => this.pedidosDelDia().filter((pedido) => pedido.importe > pedido.saldo).length,
  );

  public pendientesPago = computed(() => this.pedidosDelDia().filter((pedido) => pedido.saldo > 0).length);

  public horaEntrega(fecha: string): string {
    return new Intl.DateTimeFormat('es-UY', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(fecha));
  }

  public detallePedido(pedido: Pedido): string {
    return pedido.productos.map((producto) => `Producto #${producto.id_producto} x${producto.cantidad}`).join(', ');
  }

  public estadoPedido(pedido: Pedido): string {
    return pedido.fecha_entregado ? 'Entregado' : 'En elaboración';
  }

  public estadoPago(pedido: Pedido): string {
    if (pedido.saldo <= 0) {
      return 'Pago';
    }
    return pedido.importe > pedido.saldo ? 'Parcial' : 'Impago';
  }
}
