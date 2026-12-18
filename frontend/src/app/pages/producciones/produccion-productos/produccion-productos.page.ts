import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonTitle,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonText,
  AlertController,
} from '@ionic/angular';
import { environment } from '../../../../environments/environment';
import { ProductosService, Producto } from '../../../services/api/productos.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

interface PedidoProductoItem {
  id_producto: number;
  cantidad: number;
  peso_unitario: number;
  precio_unitario: number;
  importe: number;
  envasado: boolean;
  elaborado: boolean;
}

interface PedidoProduccion {
  id_pedido: number;
  id_cliente: number;
  nombre_cliente?: string;
  id_produccion: number;
  importe: number;
  saldo: number;
  fecha_creacion: string;
  fecha_entrega: string;
  fecha_entregado: string | null;
  estado: string;
  notas?: string | null;
  productos: PedidoProductoItem[];
  // Campos auxiliares en UI para añadir producto nuevo a este pedido
  nuevoProductoId?: number | null;
  nuevaCantidad?: number | null;
}

@Component({
  selector: 'app-produccion-productos',
  templateUrl: './produccion-productos.page.html',
  styleUrls: ['./produccion-productos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonTitle,
    IonCard,
    RouterLink,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonText,
  ],
})
export class ProduccionProductosPage implements OnInit {
  private http = inject(HttpClient);
  private productosService = inject(ProductosService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private loc = inject(Location);
  private alertCtrl = inject(AlertController);

  id_produccion = input.required<number>();

  pedidos = signal<PedidoProduccion[]>([]);
  catalogoProductos = signal<Producto[]>([]);
  nombresProductos = new Map<number, string>();

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    const idProd = Number(this.id_produccion());
    try {
      const [todosProductos, pedidosDeProduccion, resumenItems] = await Promise.all([
        this.productosService.getAll(),
        firstValueFrom(
          this.http.get<PedidoProduccion[]>(`${environment.apiUrl}/pedidos?id_produccion=${idProd}`),
        ),
        this.produccionPedidosService.getPedidosProductos(idProd),
      ]);

      this.catalogoProductos.set(todosProductos);
      this.nombresProductos.clear();
      todosProductos.forEach((p) => this.nombresProductos.set(p.id_producto, p.nombre));

      // Mapear nombre_cliente desde getPedidosProductos
      const mapaClientes = new Map<number, string>();
      resumenItems.forEach((item) => mapaClientes.set(item.id_pedido, item.nombre_cliente));

      const pedidosEnriquecidos = pedidosDeProduccion.map((ped) => ({
        ...ped,
        nombre_cliente: mapaClientes.get(ped.id_pedido) || `Cliente #${ped.id_cliente}`,
        nuevoProductoId: null,
        nuevaCantidad: null,
      }));

      this.pedidos.set(pedidosEnriquecidos);
    } catch (err) {
      console.error('Error al cargar productos de la producción:', err);
    }
  }

  obtenerNombreProducto(id_producto: number): string {
    return this.nombresProductos.get(id_producto) ?? `Producto #${id_producto}`;
  }

  productosDisponiblesParaPedido(pedido: PedidoProduccion): Producto[] {
    const yaIncluidos = new Set(pedido.productos.map((p) => p.id_producto));
    return this.catalogoProductos().filter((p) => p.activo && !yaIncluidos.has(p.id_producto));
  }

  async guardarCambiosPedido(pedido: PedidoProduccion) {
    const productosLimpios = pedido.productos.map((p) => ({
      id_producto: p.id_producto,
      cantidad: Math.floor(Number(p.cantidad)),
    }));

    if (productosLimpios.some((p) => !p.cantidad || p.cantidad < 1)) {
      await this.mostrarAviso('Error', 'Todas las cantidades deben ser mayores o iguales a 1.');
      return;
    }

    try {
      await firstValueFrom(
        this.http.put(`${environment.apiUrl}/pedidos/${pedido.id_pedido}`, {
          id_cliente: pedido.id_cliente,
          fecha_entrega: pedido.fecha_entrega,
          notas: pedido.notas ?? undefined,
          productos: productosLimpios,
        }),
      );

      await this.mostrarAviso('Guardado', 'Las cantidades del pedido se actualizaron correctamente.');
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('No se pudo guardar', err?.error?.message || 'Error al actualizar el pedido.');
    }
  }

  async agregarProductoAPedido(pedido: PedidoProduccion) {
    if (!pedido.nuevoProductoId || !pedido.nuevaCantidad || pedido.nuevaCantidad < 1) return;

    const nuevosProductos = [
      ...pedido.productos.map((p) => ({
        id_producto: p.id_producto,
        cantidad: Math.floor(Number(p.cantidad)),
      })),
      {
        id_producto: Number(pedido.nuevoProductoId),
        cantidad: Math.floor(Number(pedido.nuevaCantidad)),
      },
    ];

    try {
      await firstValueFrom(
        this.http.put(`${environment.apiUrl}/pedidos/${pedido.id_pedido}`, {
          id_cliente: pedido.id_cliente,
          fecha_entrega: pedido.fecha_entrega,
          notas: pedido.notas ?? undefined,
          productos: nuevosProductos,
        }),
      );

      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('No se pudo agregar', err?.error?.message || 'Error al agregar producto al pedido.');
    }
  }

  async quitarProductoDePedido(pedido: PedidoProduccion, id_producto: number) {
    const restantes = pedido.productos.filter((p) => p.id_producto !== id_producto);

    const alert = await this.alertCtrl.create({
      header: 'Quitar producto',
      message:
        restantes.length === 0
          ? 'Es el único producto de este pedido. Si lo quitás, se eliminará el pedido completo de la producción. ¿Continuar?'
          : `¿Quitar "${this.obtenerNombreProducto(id_producto)}" de este pedido?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Quitar',
          role: 'destructive',
          handler: async () => {
            try {
              if (restantes.length === 0) {
                await firstValueFrom(this.http.delete(`${environment.apiUrl}/pedidos/${pedido.id_pedido}`));
              } else {
                await firstValueFrom(
                  this.http.put(`${environment.apiUrl}/pedidos/${pedido.id_pedido}`, {
                    id_cliente: pedido.id_cliente,
                    fecha_entrega: pedido.fecha_entrega,
                    notas: pedido.notas ?? undefined,
                    productos: restantes.map((p) => ({
                      id_producto: p.id_producto,
                      cantidad: Math.floor(Number(p.cantidad)),
                    })),
                  }),
                );
              }
              await this.cargarDatos();
            } catch (err: any) {
              await this.mostrarAviso('Error', err?.error?.message || 'No se pudo quitar el producto.');
            }
          },
        },
      ],
    });

    await alert.present();
  }

  private async mostrarAviso(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['Entendido'],
    });
    await alert.present();
  }

  volver() {
    this.loc.back();
  }
}
