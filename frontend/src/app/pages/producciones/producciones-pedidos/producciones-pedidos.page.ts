import { Component, computed, inject, input, resource } from '@angular/core';
import {
  IonContent,
  IonTitle,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
} from '@ionic/angular';

import { PedidosService } from '../../../services/api/pedidos.service';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { Location } from '@angular/common';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

@Component({
  selector: 'app-produccion-detalle',
  templateUrl: './producciones-pedidos.page.html',
  styleUrls: ['./producciones-pedidos.page.scss'],
  imports: [
    IonContent,
    IonTitle,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
  ],
})
export class ProduccionPedidosPage {
  private produccionPedidosService = inject(ProduccionPedidosService);
  private pedidosService = inject(PedidosService);
  private produccionesService = inject(ProduccionesService);
  private loc = inject(Location);

  public id_produccion = input.required<number>();

  public pedidosProductosResource = resource({
    params: () => this.id_produccion(),
    loader: async ({ params: id_produccion }) => {
      return await this.produccionPedidosService.getPedidosProductos(id_produccion);
    },
  });

  public produccionResource = resource({
    params: () => this.id_produccion(),
    loader: async ({ params: id_produccion }) => {
      return await this.produccionesService.getById(id_produccion);
    },
  });

  public pedidos = computed(() => {
    const productos = this.pedidosProductosResource.value() ?? [];
    const agrupados = new Map<
      number,
      {
        id_pedido: number;
        id_cliente: number;
        nombre_cliente: string;
        productos: typeof productos;
      }
    >();

    for (const producto of productos) {
      if (!agrupados.has(producto.id_pedido)) {
        agrupados.set(producto.id_pedido, {
          id_pedido: producto.id_pedido,
          id_cliente: producto.id_cliente,
          nombre_cliente: producto.nombre_cliente,
          productos: [],
        });
      }

      agrupados.get(producto.id_pedido)!.productos.push(producto);
    }

    return Array.from(agrupados.values());
  });

  public async marcarProductoListo(id_pedido: number, id_producto: number) {
    await this.pedidosService.marcarProducto(this.id_produccion(), id_pedido, id_producto, true);

    await this.pedidosProductosResource.reload();
  }

  public volver() {
    this.loc.back();
  }
}
