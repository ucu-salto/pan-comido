import { Component, computed, inject, input, resource } from '@angular/core';
import { Router } from '@angular/router';
import { IonCard, IonCardContent, IonContent, IonText, IonTitle } from '@ionic/angular';
import type { Pedido, PedidoInput } from '../../../models/pedidos-models';
import { PedidoFormForm } from '../../../component/pedido-form/pedido-form.form';
import { PedidosService } from '../../../services/api/pedidos.service';
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

@Component({
  selector: 'app-pedidos-editar',
  templateUrl: './pedidos-editar.page.html',
  styleUrls: ['./pedidos-editar.page.scss'],
  imports: [IonContent, PedidoFormForm, IonText, IonTitle],
})
export class PedidosEditarPage {
  public id_pedido = input.required<number>();

  private pedidosService = inject(PedidosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  public pedidoResource = resource({
    params: () => {
      const id_pedido = this.id_pedido();
      if (!id_pedido) {
        return undefined;
      }
      return { id_pedido };
    },
    loader: async (opciones) => {
      const id_pedido = opciones.params.id_pedido;
      const pedido = await this.pedidosService.getById(id_pedido);
      return pedido;
    },
  });

  public pedidoInicial = computed<PedidoInput | null>(() => {
    const pedido = this.pedidoResource.value();
    if (!pedido) {
      return null;
    }

    return this.convertirPedido(pedido);
  });

  public idProduccionInicial = computed(() => this.pedidoResource.value()?.id_produccion ?? null);

  public async actualizarPedido(pedido: PedidoInput): Promise<void> {
    if (this.pedidoResource.value()?.estado !== 'INGRESADO') {
      this.errorService.addNotification(NOTIFICATION_TYPES.ERROR, 'Solo se pueden editar pedidos en estado INGRESADO');
      return;
    }

    try {
      const actualizado = await this.pedidosService.update(this.id_pedido(), pedido);
      if (!actualizado) {
        this.errorService.addNotification(NOTIFICATION_TYPES.ERROR, 'No se encontró el pedido para actualizar');
        return;
      }

      this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Pedido actualizado correctamente');
      await this.router.navigate(['/admin/pedidos']);
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  public async cancelarPedido(): Promise<void> {
    await this.router.navigate(['/admin/pedidos']);
  }

  private convertirPedido(pedido: Pedido): PedidoInput {
    const fechaEntrega = new Date(pedido.fecha_entrega);
    const fechaLocal = Number.isNaN(fechaEntrega.getTime())
      ? ''
      : new Date(fechaEntrega.getTime() - fechaEntrega.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

    return {
      id_cliente: pedido.id_cliente,
      fecha_entrega: fechaLocal,
      productos: pedido.productos.map((producto) => ({
        id_producto: producto.id_producto,
        cantidad: producto.cantidad,
      })),
    };
  }
}
