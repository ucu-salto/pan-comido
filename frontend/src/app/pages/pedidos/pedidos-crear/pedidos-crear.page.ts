import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import type { PedidoInput } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import { PedidoFormForm } from '../../../component/pedido-form/pedido-form.form';
import { IonTitle } from '@ionic/angular';

@Component({
  selector: 'app-pedidos-crear',
  templateUrl: './pedidos-crear.page.html',
  styleUrls: ['./pedidos-crear.page.scss'],
  imports: [IonContent, PedidoFormForm, IonTitle],
})
export class PedidosCrearPage {
  private pedidosService = inject(PedidosService);
  private router = inject(Router);

  public pedidoVacio: PedidoInput = {
    id_cliente: 0,
    id_produccion: 0,
    fecha_entrega: '',
    productos: [],
  };

  public async crearPedido(pedido: PedidoInput): Promise<void> {
    await this.pedidosService.create(pedido);
    await this.router.navigate(['/admin/pedidos']);
  }

  public async cancelarPedido(): Promise<void> {
    await this.router.navigate(['/admin/pedidos']);
  }
}
