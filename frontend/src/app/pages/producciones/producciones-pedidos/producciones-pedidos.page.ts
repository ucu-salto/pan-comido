import { Component, computed, inject, input, resource } from '@angular/core';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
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
  AlertController
} from '@ionic/angular';

import { PedidosService } from '../../../services/api/pedidos.service';
import { ProduccionesService } from '../../../services/api/producciones.service';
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
    RouterLink,
  ],
})
export class ProduccionPedidosPage {
  private produccionPedidosService = inject(ProduccionPedidosService);
  private pedidosService = inject(PedidosService);
  private produccionesService = inject(ProduccionesService);
  private loc = inject(Location);
  private alertCtrl = inject(AlertController);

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

  // Agrupa los productos por pedido/cliente para mostrarlos en tarjetas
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

  // Capacidad por bandeja de tus 11 productos
  private obtenerCapacidadBandeja(nombreProducto: string): number {
    const nombre = nombreProducto.toLowerCase();

    if (nombre.includes('bauru')) return 6;
    if (nombre.includes('pan de viena')) return 7;
    if (nombre.includes('catalán') || nombre.includes('catalan')) return 28;
    if (nombre.includes('tortuga hamburguesa')) return 42;
    if (nombre.includes('tortuga') || nombre.includes('vienita')) return 30;

    return 6; // Respaldo obligatorio por si se agrega un producto nuevo
  }

  // Agrupa por variedad de pan sin mezclar y calcula bandejas enteras
  private sumarBandejasPorVariedad(productos: any[]): number {
    const totalesPorVariedad = new Map<string, number>();

    for (const prod of productos) {
      const actual = totalesPorVariedad.get(prod.nombre_producto) ?? 0;
      totalesPorVariedad.set(prod.nombre_producto, actual + prod.cantidad);
    }

    let totalBandejas = 0;
    totalesPorVariedad.forEach((cantidad, nombre) => {
      const capacidad = this.obtenerCapacidadBandeja(nombre);
      totalBandejas += Math.ceil(cantidad / capacidad);
    });

    return totalBandejas;
  }

  public totalBandejas = computed(() => {
    const productos = this.pedidosProductosResource.value() ?? [];
    return this.sumarBandejasPorVariedad(productos);
  });

  public bandejasListas = computed(() => {
    const productos = this.pedidosProductosResource.value() ?? [];
    const listos = productos.filter((prod) => Boolean(prod.envasado));
    return this.sumarBandejasPorVariedad(listos);
  });

  public async marcarProductoListo(id_pedido: number, id_producto: number) {
    await this.pedidosService.marcarProducto(this.id_produccion(), id_pedido, id_producto, true);

    const productosActuales = this.pedidosProductosResource.value() ?? [];
    const todosListos =
      productosActuales.length > 0 &&
      productosActuales.every(
        (p) => Boolean(p.envasado) || (p.id_pedido === id_pedido && p.id_producto === id_producto)
      );

    this.pedidosProductosResource.reload();

    const prodActual = this.produccionResource.value();
    if (todosListos && prodActual && !prodActual.fecha_fin) {
      await this.produccionesService.cerrar(Number(this.id_produccion()));
      this.produccionResource.reload();
    }
  }

  public async confirmarAbortar() {
    const alert = await this.alertCtrl.create({
      header: 'Abortar producción',
      message: '¿Estás seguro de que querés frenar y abortar esta producción iniciada?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Sí, abortar',
          role: 'destructive',
          handler: async () => {
            await this.produccionesService.cerrar(Number(this.id_produccion()));
            this.loc.back();
          },
        },
      ],
    });

    await alert.present();
  }
  

  public volver() {
    this.loc.back();
  }
}
