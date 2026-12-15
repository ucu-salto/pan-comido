import { Component, computed, inject, input, resource } from '@angular/core';
import { PedidosService } from '../../../services/api/pedidos.service';
import {
  IonContent,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonChip,
  IonLabel,
} from '@ionic/angular';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import { ProductosService } from '../../../services/api/productos.service';
import { Router, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

@Component({
  selector: 'app-pedidos-detalle',
  templateUrl: './pedidos-detalle.page.html',
  styleUrls: ['./pedidos-detalle.page.scss'],
  imports: [
    IonContent,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    RouterLink,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonChip,
    IonLabel,
  ],
})
export class PedidosDetallePage {
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private productosService = inject(ProductosService);
  private produccionesService = inject(ProduccionesService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private router = inject(Router);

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

    console.log('Fecha recibida:', fecha);
    console.log('Fecha interpretada:', new Date(fecha).toString());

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

  public async cambiarEstadoProducto(id_producto: number, envasado: boolean) {
    const pedidoActual = this.pedido();
    if (!pedidoActual) return;

    await this.produccionPedidosService.marcarProductoEnvasado(
      pedidoActual.id_produccion,
      pedidoActual.id_pedido,
      id_producto,
      envasado,
    );

    this.pedidoResource.reload();
  }

  public async volverAElaboracion(id_pedido: number) {
    await this.pedidosService.cambiarEstado(id_pedido, 'ELABORACION');
    this.pedidoResource.reload();
  }

  public async volver() {
    await this.router.navigate(['/admin/pedidos']);
  }
}
