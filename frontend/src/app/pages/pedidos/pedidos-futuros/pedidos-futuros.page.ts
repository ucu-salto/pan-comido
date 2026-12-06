import { Component, computed, inject, resource } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonItem,
  IonList,
  IonRow,
  IonSelect,
} from '@ionic/angular';
import { RouterLink } from '@angular/router';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';

@Component({
  selector: 'app-pedidos-futuros',
  templateUrl: './pedidos-futuros.page.html',
  styleUrls: ['./pedidos-futuros.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonList,
    IonItem,
    IonSelect,
    IonButton,
    RouterLink,
  ],
})
export class PedidosFuturosPage {
  private pedidosService = inject(PedidosService);

  public pedidosResource = resource({
    loader: async () => {
      const pedidos = await this.pedidosService.getAll();
      return pedidos;
    },
  });

  public pedidosFuturos = computed(() => {
    const hoy = new Date();
    const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    return (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);
      return !Number.isNaN(entrega.getTime()) && entrega >= manana;
    });
  });

  public fechaEntrega(fecha: string): string {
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
    return pedido.fecha_entregado ? 'Entregado' : 'En elaboración';
  }

  public estadoPago(pedido: Pedido): string {
    if (pedido.saldo <= 0) {
      return 'Pago';
    }
    return pedido.importe > pedido.saldo ? 'Parcial' : 'Impago';
  }
}
