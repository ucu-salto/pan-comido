import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { PedidoFormForm } from '../../../component/pedido-form/pedido-form.form';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import type { PedidoInput } from '../../../models/pedidos-models';
import { AuthService } from '../../../services/api/auth.service';
import { PedidosService } from '../../../services/api/pedidos.service';
import { ErrorService } from '../../../services/notification/error.service';

// El cliente logueado crea su propio pedido (no elige cliente)
@Component({
  selector: 'app-pedidos-cliente-crear',
  templateUrl: './pedidos-cliente-crear.page.html',
  imports: [IonContent, PedidoFormForm],
})
export class PedidosClienteCrearPage {
  private authService = inject(AuthService);
  private pedidosService = inject(PedidosService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  // En la base, id_cliente es el mismo id_usuario
  private id_cliente = this.authService.getUsuario()?.id_usuario ?? 0;

  public pedidoVacio: PedidoInput = {
    id_cliente: this.id_cliente,
    fecha_entrega: '',
    productos: [],
  };

  public async crearPedido(pedido: PedidoInput): Promise<void> {
    try {
      await this.pedidosService.create(pedido);
      this.errorService.addNotification(NOTIFICATION_TYPES.INFO, 'Pedido creado correctamente');
      await this.router.navigate(['/clientes', this.id_cliente, 'pedidos']);
    } catch (error) {
      this.errorService.addErrorFromError(error as Error);
    }
  }
}
