import { Component, computed, inject, input, linkedSignal, output, resource, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { DatePipe, Location } from '@angular/common';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonInput,
  IonGrid,
  IonRow,
  IonCol,
  IonList,
  IonItem,
  IonLabel,
  IonDatetime,
  IonNote,
} from '@ionic/angular';
import type { PedidoInput } from '../../models/pedidos-models';
import { ClientesService } from '../../services/api/services/api/clientes.service';
import { ProductosService } from '../../services/api/productos.service';
import { ProduccionesService } from '../../services/api/producciones.service';
import { ErrorService } from '../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../models/notifications';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pedido-form',
  templateUrl: './pedido-form.form.html',
  imports: [
    IonButton,
    IonCard,
    IonCardContent,
    IonCardTitle,
    IonInput,
    IonGrid,
    IonRow,
    IonCol,
    IonList,
    IonItem,
    IonLabel,
    IonDatetime,
    IonNote,
    RouterLink,
    DatePipe,
  ],
})
export class PedidoFormForm {
  private clientesService = inject(ClientesService);
  private productosService = inject(ProductosService);
  private produccionesService = inject(ProduccionesService);
  private errorService = inject(ErrorService);
  private locationService = inject(Location);

  public pedidoInicial = input<PedidoInput>({
    id_cliente: 0,
    fecha_entrega: '',
    notas: null,
    productos: [],
  });

  public pedidoModel = linkedSignal<PedidoInput>(() => {
    const pedido = this.pedidoInicial();
    return {
      ...pedido,
      productos: pedido.productos.map((producto) => ({ ...producto })),
    };
  });

  public pedidoForm = form(this.pedidoModel, (pedido) => {
    required(pedido.id_cliente);
    required(pedido.fecha_entrega);
  });

  public productoSeleccionado = signal<number | null>(null);
  public cantidadSeleccionada = signal<number | string>(1);
  public busquedaCliente = signal('');
  public mostrarClientes = signal(false);

  // true cuando el pedido lo hace el propio cliente: no se muestra el buscador de cliente
  // y se usa el id_cliente que viene en pedidoInicial
  public ocultarCliente = input(false);

  public restringirFechasProduccion = input(false);

  public guardar = output<PedidoInput>();
  public cancelar = output<void>();

  public clientesResource = resource({
    loader: async () => this.clientesService.getAll(),
  });

  public productosResource = resource({
    loader: async () => this.productosService.getAll(),
  });

  public produccionesResource = resource({
    loader: async () => this.produccionesService.getAll(),
  });

  public fechasProduccionAbiertas = computed(
    () =>
      new Set(
        (this.produccionesResource.value() ?? [])
          .filter((produccion) => produccion.abierta)
          .map((produccion) => produccion.fecha.slice(0, 10)),
      ),
  );

  public fechaHabilitada = computed(() => {
    if (!this.restringirFechasProduccion()) {
      return (_fecha: string) => true;
    }

    const fechasAbiertas = this.fechasProduccionAbiertas();
    return (fecha: string) => fechasAbiertas.has(fecha.slice(0, 10));
  });

  public totalEstimado = computed(() => {
    const productosDisponibles = this.productosResource.value() ?? [];
    return this.pedidoModel().productos.reduce((total, linea) => {
      const producto = productosDisponibles.find((item) => item.id_producto === linea.id_producto);
      return total + (producto?.precio_unitario ?? 0) * linea.cantidad;
    }, 0);
  });

  public cantidadProducto(idProducto: number): number {
    return this.pedidoModel().productos.find((linea) => linea.id_producto === idProducto)?.cantidad ?? 0;
  }

  public cambiarCantidad(idProducto: number, cambio: number): void {
    this.pedidoModel.update((pedido) => {
      const cantidadActual = pedido.productos.find((linea) => linea.id_producto === idProducto)?.cantidad ?? 0;

      const nuevaCantidad = Math.max(0, cantidadActual + cambio);

      const productos = pedido.productos.filter((linea) => linea.id_producto !== idProducto);

      if (nuevaCantidad > 0) {
        productos.push({
          id_producto: idProducto,
          cantidad: nuevaCantidad,
        });
      }

      return {
        ...pedido,
        productos,
      };
    });
  }

  public actualizarCantidad(idProducto: number, valor: string | null | undefined): void {
    const cantidadTexto = (valor ?? '').replace(/[^0-9]/g, '');
    const cantidad = Number(cantidadTexto) || 0;

    this.pedidoModel.update((pedido) => {
      const productos = pedido.productos.filter((linea) => linea.id_producto !== idProducto);

      if (cantidad > 0) {
        productos.push({
          id_producto: idProducto,
          cantidad,
        });
      }

      return {
        ...pedido,
        productos,
      };
    });
  }

  public quitarProducto(idProducto: number): void {
    this.pedidoModel.update((pedido) => ({
      ...pedido,
      productos: pedido.productos.filter((linea) => linea.id_producto !== idProducto),
    }));
  }

  public clientesCoincidentes = computed(() => {
    const busqueda = this.busquedaCliente().trim().toLowerCase();

    return (this.clientesResource.value() ?? []).filter((cliente) => cliente.nombre.toLowerCase().includes(busqueda));
  });

  public actualizarBusquedaCliente(valor: string | null | undefined): void {
    this.busquedaCliente.set(valor ?? '');
    this.mostrarClientes.set(true);

    this.pedidoModel.update((pedido) => ({
      ...pedido,
      id_cliente: 0,
    }));
  }

  public seleccionarCliente(id_cliente: number, nombre: string): void {
    this.pedidoModel.update((pedido) => ({
      ...pedido,
      id_cliente,
    }));

    this.busquedaCliente.set(nombre);
    this.mostrarClientes.set(false);
  }

  public fechaMinima = (() => {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return `${año}-${mes}-${dia}T00:00`;
  })();

  public actualizarNotas(valor: string | null | undefined): void {
    this.pedidoModel.update((pedido) => ({
      ...pedido,
      notas: valor ?? '',
    }));
  }

  public actualizarFechaEntrega(valor: string | string[] | null | undefined): void {
    this.pedidoModel.update((pedido) => ({
      ...pedido,
      fecha_entrega: typeof valor === 'string' ? valor : '',
    }));
  }

  public enviar(event: SubmitEvent): void {
    event.preventDefault();
    this.pedidoForm().markAsTouched();

    const pedido = this.pedidoModel();
    const camposFaltantes: string[] = [];
    if (Number(pedido.id_cliente) < 1) {
      camposFaltantes.push('seleccionar un cliente');
    }
    if (!pedido.fecha_entrega.trim()) {
      camposFaltantes.push('elegir fecha y hora de entrega');
    }

    if (camposFaltantes.length > 0) {
      this.errorService.addNotification(
        NOTIFICATION_TYPES.WARNING,
        `Falta ${camposFaltantes.join(' y ')}`,
      );
      return;
    }

    if (
      this.restringirFechasProduccion() &&
      !this.fechasProduccionAbiertas().has(pedido.fecha_entrega.slice(0, 10))
    ) {
      this.errorService.addNotification(
        NOTIFICATION_TYPES.WARNING,
        'Seleccioná una fecha con producción abierta',
      );
      return;
    }

    if (pedido.productos.length === 0) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, 'Agregá al menos un producto al pedido');
      return;
    }

    const fechaEntrega = new Date(pedido.fecha_entrega);
    if (Number.isNaN(fechaEntrega.getTime())) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, 'Ingresá una fecha de entrega válida');
      return;
    }

    this.guardar.emit({
      id_cliente: Number(pedido.id_cliente),
      fecha_entrega: fechaEntrega.toISOString(),
      notas: pedido.notas?.trim() || undefined,
      productos: pedido.productos.map((producto) => ({
        id_producto: Number(producto.id_producto),
        cantidad: Number(producto.cantidad),
      })),
    });
  }

  public cancelarFormulario() {
    this.locationService.back();
  }
}
