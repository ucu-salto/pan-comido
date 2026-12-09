import { Component, computed, inject, input, resource } from '@angular/core';
import { PedidosService } from '../../../services/api/pedidos.service';
import {
  IonContent,
  IonTitle,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
} from '@ionic/angular';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import { ProductosService } from '../../../services/api/productos.service';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pedidos-detalle',
  templateUrl: './pedidos-detalle.page.html',
  styleUrls: ['./pedidos-detalle.page.scss'],
  imports: [
    IonContent,
    IonTitle,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    RouterLink,
  ],
})
export class PedidosDetallePage {
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private productosService = inject(ProductosService);
  private loc = inject(Location);

  public id_pedido = input.required<number>();

  public pedidoResource = resource({
    params: () => this.id_pedido(),
    loader: async ({ params: id_pedido }) => {
      return await this.pedidosService.getById(id_pedido);
    },
  });

  public clientesResource = resource({
    loader: async () => await this.clientesService.getAll(),
  });

  public productosResource = resource({
    loader: async () => await this.productosService.getAll(),
  });

  public pedido = computed(() => this.pedidoResource.value() ?? null);

  public totalPagado(importe: number, saldo: number): number {
    return importe - saldo;
  }

  public formatearFecha(fecha: string | null): string {
    if (!fecha) {
      return 'Pendiente';
    }

    return new Intl.DateTimeFormat('es-UY', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(fecha));
  }

  public nombreCliente(id_cliente: number): string {
    const cliente = this.clientesResource.value()?.find((cliente) => cliente.id_cliente === id_cliente);

    return cliente?.nombre ?? `Cliente #${id_cliente}`;
  }

  public nombreProducto(id_producto: number): string {
    const producto = this.productosResource.value()?.find((producto) => producto.id_producto === id_producto);

    return producto?.nombre ?? `Producto #${id_producto}`;
  }

  public importeTotal = computed(
    () => this.pedido()?.productos.reduce((total, producto) => total + Number(producto.importe), 0) ?? 0,
  );

  public volver() {
    this.loc.back();
  }
}
