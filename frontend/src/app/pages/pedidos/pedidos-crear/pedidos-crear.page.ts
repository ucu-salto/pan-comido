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

  public errorGuardado = signal<string | null>(null);

  public async crearPedido(pedido: PedidoInput): Promise<void> {
    this.errorGuardado.set(null);

    try {
      await this.pedidosService.create(pedido);
      await this.router.navigate(['/admin/pedidos']);
    } catch (error) {
      if (!(error instanceof HttpErrorResponse)) {
        throw error;
      }

      const mensaje = error.error?.message;
      this.errorGuardado.set(typeof mensaje === 'string' ? mensaje : 'No se pudo crear el pedido.');
    }
  }
}
