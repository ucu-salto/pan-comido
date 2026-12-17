import { Component, computed, inject, resource, signal } from '@angular/core';
import {
  AlertController,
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
import { ErrorService } from '../../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../../models/notifications';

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
    IonIcon,
  ],
})
export class PedidosPage {
  private pedidosService = inject(PedidosService);
  private clientesService = inject(ClientesService);
  private authService = inject(AuthService);
  private produccionesService = inject(ProduccionesService);
  private alertController = inject(AlertController);
  private errorService = inject(ErrorService);

  public filtroVista = signal<'hoy' | 'futuros' | 'pasados'>('hoy');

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

  public fechaProduccion(fecha: string): string {
    const [año, mes, dia] = fecha.slice(0, 10).split('-');
    if (!año || !mes || !dia) return fecha;
    return `${dia}/${mes}/${año}`;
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
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);

    let pedidos = (this.pedidosResource.value() ?? []).filter((pedido) => {
      const entrega = new Date(pedido.fecha_entrega);

      if (Number.isNaN(entrega.getTime())) return false;

      if (this.filtroVista() === 'hoy') {
        return entrega >= inicioHoy && entrega < manana;
      }

      if (this.filtroVista() === 'futuros') {
        return entrega >= manana;
      }

      return entrega < inicioHoy;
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

    if (this.filtroVista() === 'hoy') {
      const ordenEstados: Record<string, number> = {
        INGRESADO: 1,
        LISTO: 2,
        ELABORACION: 3,
        ENTREGADO: 4,
        CANCELADO: 5,
      };

      pedidos.sort((a, b) => ordenEstados[a.estado] - ordenEstados[b.estado]);
    }

    if (this.filtroVista() === 'pasados') {
      pedidos.sort((a, b) => new Date(b.fecha_entrega).getTime() - new Date(a.fecha_entrega).getTime());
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
    if (valor === 'hoy' || valor === 'futuros' || valor === 'pasados') {
      this.filtroVista.set(valor);
      this.filtroFecha.set('');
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
    this.authService.usuario()?.rol === 'ADMIN' || this.authService.usuario()?.rol === 'RECEPCION';
  public esAdmin = this.authService.usuario()?.rol === 'ADMIN';

  public produccionIniciada(pedido: Pedido): boolean {
    return !!this.produccionesResource.value()?.find((produccion) => produccion.id_produccion === pedido.id_produccion)
      ?.fecha_inicio;
  }

  public async eliminarPedido(pedido: Pedido): Promise<void> {
    if (this.filtroVista() === 'pasados') return;

    const iniciado = this.produccionIniciada(pedido);
    const alert = await this.alertController.create({
      header: iniciado ? 'Cancelar pedido' : 'Eliminar pedido',
      message: iniciado
        ? `La producción ya comenzó. El pedido #${pedido.id_pedido} se cancelará y sus productos pasaran a mostrador`
        : `¿Querés eliminar completamente el pedido #${pedido.id_pedido}?`,
      buttons: [
        { text: 'Volver', role: 'cancel' },
        { text: iniciado ? 'Cancelar pedido' : 'Eliminar pedido', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;

    try {
      await this.pedidosService.delete(pedido.id_pedido);
      this.errorService.addNotification(
        NOTIFICATION_TYPES.INFO,
        iniciado ? 'Pedido cancelado' : 'Pedido eliminado correctamente',
      );
      this.pedidosResource.reload();
    } catch (error: any) {
      this.errorService.addErrorFromError(error);
    }
  }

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

  colorEstado(estado: string): string {
    switch (estado) {
      case 'INGRESADO':
        return 'medium';

      case 'ELABORACION':
        return 'warning';

      case 'LISTO':
        return 'primary';

      case 'ENTREGADO':
        return 'success';

      case 'CANCELADO':
        return 'danger';

      default:
        return 'medium';
    }
  }

  // Recarga PedidosDetalle cada vez que se vuelve a entrar
  ionViewWillEnter() {
    this.pedidosResource.reload();
  }
}
