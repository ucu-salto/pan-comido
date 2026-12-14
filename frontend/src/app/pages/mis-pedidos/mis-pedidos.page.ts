import { Component, computed, inject, input, resource } from '@angular/core';
import {
  IonContent,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonItem,
  IonLabel,
  IonText,
  IonList,
  IonGrid,
  IonRow,
  IonCol,
  ModalController,
  IonButton,
  IonModal,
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
    IonList,
    IonItem,
    IonLabel,
    IonModal,
    RouterLink,
  ],
})
export class MisPedidosPage {
  private pedidosService = inject(PedidosService);
  private modalCtrl = inject(ModalController);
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

  public modalAbierto = false;
  public pedidoSeleccionado: Pedido | null = null;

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

  public async verDetalle(id_pedido: number) {
    this.pedidoSeleccionado = await this.pedidosService.getById(id_pedido);
    this.modalAbierto = true;
  }

  public cerrarModal() {
    this.modalAbierto = false;
    this.pedidoSeleccionado = null;
  }

  public pedidos = computed(() => this.pedidosResource.value() ?? []);

  ionViewWillEnter(): void {
    this.pedidosResource.reload();
  }
}
