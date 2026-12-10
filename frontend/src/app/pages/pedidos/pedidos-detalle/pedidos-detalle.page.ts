import { Component, computed, inject, input, resource } from '@angular/core';
import { PedidosService } from '../../../services/api/pedidos.service';
import {
  AlertController,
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
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import { ProductosService } from '../../../services/api/productos.service';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';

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
    IonSelect,
    IonSelectOption,
  ],
})
export class PedidosDetallePage {
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private productosService = inject(ProductosService);
  private loc = inject(Location);
  private produccionesService = inject(ProduccionesService);
  private alertController = inject(AlertController);

  public id_pedido = input.required<number>();
  public id_produccion = input.required<number>();

  public pedidoResource = resource({
    params: () => ({
      id_produccion: this.id_produccion(),
      id_pedido: this.id_pedido(),
    }),
    loader: async ({ params }) => {
      return await this.pedidosService.getByIdProduccion(params.id_produccion, params.id_pedido);
    },
  });

  public produccionResource = resource({
    params: () => this.id_produccion(),
    loader: async ({ params: id_produccion }) => {
      return await this.produccionesService.getById(id_produccion);
    },
  });

  public clientesResource = resource({
    loader: async () => await this.clientesService.getAll(),
  });

  public productosResource = resource({
    loader: async () => await this.productosService.getAll(),
  });

  public pedido = computed(() => this.pedidoResource.value() ?? null);
  public produccion = computed(() => this.produccionResource.value() ?? null);

  public totalPagado(): number {
    return this.importeTotal() - (this.pedido()?.saldo ?? 0);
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

  public saldoPendiente(): number {
    return this.pedido()?.saldo ?? 0;
  }

  public async cambiarEstadoProducto(id_producto: number, pronto: boolean) {
    const pedidoActual = this.pedido();

    if (!pedidoActual) {
      return;
    }

    await this.pedidosService.marcarProducto(pedidoActual.id_produccion, pedidoActual.id_pedido, id_producto, pronto);

    this.pedidoResource.reload();
  }

  // HU-C10: se cancela un pedido INGRESADO (antes de que empiece la elaboración) a pedido del cliente.
  public async confirmarCancelacion(): Promise<void> {
    const pedidoActual = this.pedido();
    if (!pedidoActual || pedidoActual.estado !== 'INGRESADO') {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Cancelar pedido',
      message: `¿Querés cancelar el pedido #${pedidoActual.id_pedido}? Se anula el encargo del cliente.`,
      buttons: [
        { text: 'Volver', role: 'cancel' },
        { text: 'Cancelar pedido', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') {
      return;
    }

    try {
      await this.pedidosService.cambiarEstado(pedidoActual.id_pedido, 'CANCELADO');
      this.pedidoResource.reload();
    } catch (error) {
      console.error('Error al cancelar el pedido:', error);
      const errorAlert = await this.alertController.create({
        header: 'No se pudo cancelar',
        message: 'El pedido ya no está en estado Ingresado. No se realizaron cambios',
        buttons: ['Aceptar'],
      });
      await errorAlert.present();
    }
  }

  public async volverAElaboracion(id_pedido: number) {
    await this.pedidosService.cambiarEstado(id_pedido, 'ELABORACION');
    this.pedidoResource.reload();
  }

  public volver() {
    this.loc.back();
  }
}
