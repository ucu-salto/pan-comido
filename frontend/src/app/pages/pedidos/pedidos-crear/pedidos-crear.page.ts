import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import type { PedidoInput } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import { PedidoFormForm } from '../../../component/pedido-form/pedido-form.form';
import { IonTitle } from '@ionic/angular';
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

@Component({
  selector: 'app-pedidos-crear',
  templateUrl: './pedidos-crear.page.html',
  styleUrls: ['./pedidos-crear.page.scss'],
  imports: [IonContent, PedidoFormForm],
})
export class PedidosCrearPage {
  private pedidosService = inject(PedidosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  public pedidoVacio: PedidoInput = {
    id_cliente: 0,
    fecha_entrega: '',
    productos: [],
  };

  ionViewWillEnter(): void {
    this.pedidoVacio = {
      id_cliente: 0,
      fecha_entrega: '',
      notas: null,
      productos: [],
    };
  }

  public async crearPedido(pedido: PedidoInput): Promise<void> {
    try {
      const pedidoCreado = await this.pedidosService.create(pedido);

      this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Pedido creado correctamente');

      await this.router.navigate(
        ['/admin/pedidos/producciones', pedidoCreado.id_produccion, 'pedidos', pedidoCreado.id_pedido],
        { replaceUrl: true },
      );
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

  public async cancelarPedido(): Promise<void> {
    await this.router.navigate(['/admin/pedidos']);
  }
}
