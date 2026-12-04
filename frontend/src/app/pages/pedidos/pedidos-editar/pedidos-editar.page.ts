import { Component, computed, inject, input, resource } from '@angular/core';
import { PedidosService } from '../../../services/api/pedidos.service';
import { Pedido } from '../../../models/pedidos-models';
import {
  IonContent,
  IonTitle,
  IonCard,
  IonCardContent,
  IonText,
  IonInput,
  IonButton,
  IonSelect,
  IonCardSubtitle,
} from '@ionic/angular';

@Component({
  selector: 'app-pedidos-editar',
  templateUrl: './pedidos-editar.page.html',
  styleUrls: ['./pedidos-editar.page.scss'],
  imports: [IonContent, IonTitle, IonCard, IonCardContent, IonText, IonInput, IonButton, IonSelect],
})
export class PedidosEditarPage {
  public id_pedido = input.required<number>();

  private pedidosService = inject(PedidosService);

  private pedidosResource = resource({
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

  public pedido = computed<Pedido | null>(() => {
    const p = this.pedidosResource.value();
    if (!p) {
      return null;
    }
    return p;
  });
}
