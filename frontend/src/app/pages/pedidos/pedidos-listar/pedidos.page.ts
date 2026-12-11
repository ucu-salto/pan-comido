import { Component, computed, inject, resource, signal } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonRow,
  IonText,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonIcon,
} from '@ionic/angular';
import { PedidosService } from '../../../services/api/pedidos.service';
import { RouterLink } from '@angular/router';
import type { Pedido } from '../../../models/pedidos-models';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import { AuthService } from '../../../services/api/auth.service';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    RouterLink,
    IonText,
    IonSelect,
    IonSelectOption,
    IonInput,
    DatePipe,
    IonIcon,
  ],
})
export class PedidosPage {
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private authService = inject(AuthService);
  private produccionesService = inject(ProduccionesService);

  public filtroVista = signal<'hoy' | 'futuros'>('hoy');

  public filtroFecha = signal('');
  public filtroCliente = signal<number | undefined>(undefined);
  public filtroProduccion = signal<number | undefined>(undefined);
  public filtroEstado = signal<Pedido['estado'] | undefined>(undefined);

  public pedidosResource = resource({
    loader: async () => {
      const pedidos = await this.pedidosService.getAll();
      return pedidos;
    },
  });

  public clientesResource = resource({
    loader: async () => await this.clientesService.getAll(),
  });

  public produccionesResource = resource({
    loader: async () => await this.produccionesService.getAll(),
  });

  public nombreCliente(id_cliente: number): string {
    const cliente = this.clientesResource.value()?.find((cliente) => cliente.id_cliente === id_cliente);

    return cliente?.nombre ?? `Cliente #${id_cliente}`;
  }

  public pedidosDelDia = computed(() => {
    const hoy = new Date();
    return (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);
      return (
        !Number.isNaN(entrega.getTime()) &&
        entrega.getFullYear() === hoy.getFullYear() &&
        entrega.getMonth() === hoy.getMonth() &&
        entrega.getDate() === hoy.getDate()
      );
    });
  });

  public pedidosFuturos = computed(() => {
    const hoy = new Date();
    const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    return (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);
      return !Number.isNaN(entrega.getTime()) && entrega >= manana;
    });
  });

  public pedidosVisibles = computed(() => {
    const hoy = new Date();

    let pedidos = (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);

      if (Number.isNaN(entrega.getTime())) return false;

      if (this.filtroVista() === 'hoy') {
        return (
          entrega.getFullYear() === hoy.getFullYear() &&
          entrega.getMonth() === hoy.getMonth() &&
          entrega.getDate() === hoy.getDate()
        );
      }

      const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
      return entrega >= manana;
    });

    const fecha = this.filtroFecha();
    const cliente = this.filtroCliente();
    const produccion = this.filtroProduccion();
    const estado = this.filtroEstado();

    if (fecha) {
      pedidos = pedidos.filter((pedido) => pedido.fecha_entrega.substring(0, 10) === fecha);
    }

    if (cliente !== undefined) {
      pedidos = pedidos.filter((pedido) => pedido.id_cliente === cliente);
    }

    if (produccion !== undefined) {
      pedidos = pedidos.filter((pedido) => pedido.id_produccion === produccion);
    }

    if (estado !== undefined) {
      pedidos = pedidos.filter((pedido) => pedido.estado === estado);
    }

    return pedidos;
  });

  public unidadesTotales = computed(() =>
    this.pedidosVisibles().reduce(
      (total, pedido) => total + pedido.productos.reduce((subtotal, producto) => subtotal + producto.cantidad, 0),
      0,
    ),
  );

  public pagosRegistrados = computed(
    () => this.pedidosVisibles().filter((pedido) => pedido.importe > pedido.saldo).length,
  );

  public pendientesPago = computed(() => this.pedidosVisibles().filter((pedido) => pedido.saldo > 0).length);

  public cambiarVista(valor: unknown): void {
    if (valor === 'hoy' || valor === 'futuros') {
      this.filtroVista.set(valor);
    }
  }

  public fechaEntrega(fecha: string): string {
    if (this.filtroVista() === 'hoy') {
      return new Intl.DateTimeFormat('es-UY', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(fecha));
    }

    return new Intl.DateTimeFormat('es-UY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(fecha));
  }

  public detallePedido(pedido: Pedido): string {
    return pedido.productos.map((producto) => `Producto #${producto.id_producto} x${producto.cantidad}`).join(', ');
  }

  public estadoPedido(pedido: Pedido): string {
    return pedido.fecha_entregado ? 'ENTREGADO' : pedido.estado;
  }

  public estadoPago(pedido: Pedido): string {
    if (pedido.saldo <= 0) {
      return 'Pago';
    }
    return 'No pago';
  }

  public puedeMarcarListo =
    this.authService.getUsuario()?.rol === 'ADMIN' || this.authService.getUsuario()?.rol === 'RECEPCION';

  public async entregarPedido(pedido: Pedido): Promise<void> {
    await this.pedidosService.cambiarEstado(pedido.id_pedido, 'ENTREGADO');
    this.pedidosResource.reload();
  }

  public limpiarFiltros(): void {
    this.filtroFecha.set('');
    this.filtroCliente.set(undefined);
    this.filtroProduccion.set(undefined);
    this.filtroEstado.set(undefined);
  }

  // Recarga PedidosDetalle cada vez que se vuelve a entrar
  ionViewWillEnter() {
    this.pedidosResource.reload();
  }
}
