import { Component, inject } from '@angular/core';
import { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import { IonContent, IonTitle, IonCard, IonCardContent, IonText, IonSelect, IonInput, IonButton } from '@ionic/angular';

@Component({
  selector: 'app-pedidos-crear',
  templateUrl: './pedidos-crear.page.html',
  styleUrls: ['./pedidos-crear.page.scss'],
  imports: [IonContent, IonTitle, IonCard, IonCardContent, IonText, IonInput, IonButton, IonSelect],
})
export class PedidosCrearPage {
  private pedidosService = inject(PedidosService);

  public async crearPedido(pedido: Pedido) {
    await this.pedidosService.create(pedido);
  }
}
