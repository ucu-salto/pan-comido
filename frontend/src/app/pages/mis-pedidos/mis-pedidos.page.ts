import { Component, computed, inject, input, resource } from '@angular/core';
import {
  IonContent,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
} from '@ionic/angular';
import { DatePipe } from '@angular/common';
import { PedidosService } from '../../services/api/pedidos.service';
import { ProductosService } from '../../services/api/productos.service';
import { Pedido } from '../../models/pedidos-models';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-mis-pedidos',
  templateUrl: './mis-pedidos.page.html',
  styleUrls: ['./mis-pedidos.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonText,
    DatePipe,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    RouterLink,
  ],
})
export class MisPedidosPage {
  private pedidosService = inject(PedidosService);
  private productosService = inject(ProductosService);

  public id_cliente = input.required<number>();

  public pedidosResource = resource({
    params: () => this.id_cliente(),
    loader: async ({ params: id_cliente }) => {
      return await this.pedidosService.getByIdCliente(id_cliente);
    },
  });

  public productosResource = resource({
    loader: async () => await this.productosService.getAll(),
  });

  public nombreProducto(id_producto: number): string {
    const producto = this.productosResource.value()?.find((producto) => producto.id_producto === id_producto);

    return producto?.nombre ?? `Producto #${id_producto}`;
  }

  public formatearFecha(fecha: string | null): string {
    if (!fecha) return 'Pendiente';

    return new Intl.DateTimeFormat('es-UY', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(fecha));
  }

  public pedidos = computed(() => this.pedidosResource.value() ?? []);

  public estadoPedido(pedido: Pedido): string {
    return pedido.fecha_entregado ? 'ENTREGADO' : pedido.estado;
  }

  colorEstado(estado: string): string {
    switch (estado) {
      case 'INGRESADO':
        return 'medium';

      case 'ELABORACION':
        return 'warning';

      case 'LISTO':
        return 'primary';

      case 'ENTREGADO':
        return 'success';

      case 'CANCELADO':
        return 'danger';

      default:
        return 'medium';
    }
  }

  ionViewWillEnter(): void {
    this.pedidosResource.reload();
  }
}
