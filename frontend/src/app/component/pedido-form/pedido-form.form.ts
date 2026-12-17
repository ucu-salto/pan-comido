import { Component, computed, effect, inject, input, linkedSignal, output, resource, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import {
  AlertController,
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
import { ProduccionPedidosService } from '../../services/api/produccion-pedido.service';
import { ProduccionesService } from '../../services/api/producciones.service';
import { ErrorService } from '../../services/notification/error.service';
import { NOTIFICATION_TYPES } from '../../models/notifications';
import { RouterLink } from '@angular/router';

function fechaDiaAnterior(fecha: string): string | undefined {
  const fechaAnterior = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(fechaAnterior.getTime()) || fechaAnterior.toISOString().slice(0, 10) !== fecha) {
    return undefined;
  }

  fechaAnterior.setUTCDate(fechaAnterior.getUTCDate() - 1);
  return fechaAnterior.toISOString().slice(0, 10);
}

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
  ],
})
export class PedidoFormForm {
  private clientesService = inject(ClientesService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private produccionesService = inject(ProduccionesService);
  private errorService = inject(ErrorService);
  private alertCtrl = inject(AlertController);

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
  public cantidadBorradores = signal<Record<number, string>>({});
  public busquedaCliente = signal('');
  public mostrarClientes = signal(false);
  public indiceClienteActivo = signal(-1);

  private reiniciarEstadoAuxiliar = effect(() => {
    this.pedidoInicial();
    this.busquedaCliente.set('');
    this.mostrarClientes.set(false);
    this.indiceClienteActivo.set(-1);
    this.productoSeleccionado.set(null);
    this.cantidadSeleccionada.set(1);
    this.cantidadBorradores.set({});
  });

  // true cuando el pedido lo hace el propio cliente: no se muestra el buscador de cliente
  // y se usa el id_cliente que viene en pedidoInicial
  public ocultarCliente = input(false);

  public restringirFechasProduccion = input(false);
  public idProduccionInicial = input<number | null>(null);

  public guardar = output<PedidoInput>();
  public cancelar = output<void>();

  public clientesResource = resource({
    loader: async () => this.clientesService.getAll(),
  });

  public produccionesResource = resource({
    loader: async () => this.produccionesService.getAll(),
  });

  public idProduccionSeleccionada = computed(() => this.obtenerIdProduccionParaFecha(this.pedidoModel().fecha_entrega));

  public productosProduccionResource = resource({
    params: () => this.idProduccionSeleccionada(),
    loader: async ({ params: idProduccion }) => this.produccionPedidosService.getProductosActivos(idProduccion),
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
    const productosDisponibles = this.productosProduccionResource.value() ?? [];
    return this.pedidoModel().productos.reduce((total, linea) => {
      const producto = productosDisponibles.find((item) => item.id_producto === linea.id_producto);
      return total + (producto?.precio_unitario ?? 0) * linea.cantidad;
    }, 0);
  });

  private obtenerIdProduccionParaFecha(fechaEntrega: string): number | undefined {
    const fecha = fechaEntrega.slice(0, 10);
    if (!fecha) {
      return undefined;
    }

    const idProduccionInicial = this.idProduccionInicial();
    if (idProduccionInicial !== null && fecha === this.pedidoInicial().fecha_entrega.slice(0, 10)) {
      return idProduccionInicial;
    }

    const producciones = this.produccionesResource.value() ?? [];
    const buscarProduccionAbierta = (fechaProduccion: string) =>
      producciones
        .filter((produccion) => produccion.abierta && produccion.fecha.slice(0, 10) === fechaProduccion)
        .sort((a, b) => a.id_produccion - b.id_produccion)[0]?.id_produccion;

    const idProduccionMismoDia = buscarProduccionAbierta(fecha);
    if (idProduccionMismoDia !== undefined) {
      return idProduccionMismoDia;
    }

    const fechaAnterior = fechaDiaAnterior(fecha);
    return fechaAnterior ? buscarProduccionAbierta(fechaAnterior) : undefined;
  }

  public cantidadProducto(idProducto: number): number {
    return this.pedidoModel().productos.find((linea) => linea.id_producto === idProducto)?.cantidad ?? 0;
  }

  public cantidadValor(idProducto: number): string {
    return this.cantidadBorradores()[idProducto] ?? String(this.cantidadProducto(idProducto));
  }

  public cantidadInvalida(idProducto: number): boolean {
    const borrador = this.cantidadBorradores()[idProducto];
    if (borrador === undefined) return false;
    return !/^\d+$/.test(borrador) || !Number.isSafeInteger(Number(borrador));
  }

  public cambiarCantidad(idProducto: number, cambio: number): void {
    this.cantidadBorradores.update((borradores) => {
      const { [idProducto]: _, ...resto } = borradores;
      return resto;
    });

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

  public actualizarCantidad(idProducto: number, event: CustomEvent<{ value?: string | null }>): void {
    const valor = event.detail.value ?? '';
    const cantidad = Number(valor);

    this.cantidadBorradores.update((borradores) => ({ ...borradores, [idProducto]: valor }));
    if (!/^\d+$/.test(valor) || !Number.isSafeInteger(cantidad)) return;

    this.pedidoModel.update((pedido) => {
      const productos = pedido.productos.filter((linea) => linea.id_producto !== idProducto);

      if (valor !== '' && cantidad > 0) {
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

    this.cantidadBorradores.update((borradores) => {
      const { [idProducto]: _, ...resto } = borradores;
      return resto;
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
    this.indiceClienteActivo.set(-1);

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
    this.indiceClienteActivo.set(-1);
  }

  public manejarTeclaCliente(event: KeyboardEvent): void {
    const clientes = this.clientesCoincidentes();

    if (event.key === 'ArrowDown' && this.mostrarClientes()) {
      event.preventDefault();
      if (clientes.length > 0) {
        this.indiceClienteActivo.update((indice) => (indice + 1) % clientes.length);
      }
      return;
    }

    if (event.key === 'ArrowUp' && this.mostrarClientes()) {
      event.preventDefault();
      if (clientes.length > 0) {
        this.indiceClienteActivo.update((indice) => (indice <= 0 ? clientes.length - 1 : indice - 1));
      }
      return;
    }

    if (event.key === 'Enter' && this.mostrarClientes()) {
      event.preventDefault();
      if (clientes.length > 0) {
        const indice = this.indiceClienteActivo();
        const cliente = clientes[indice >= 0 ? indice : 0];
        this.seleccionarCliente(cliente.id_cliente, cliente.nombre);
      }
      return;
    }

    if (event.key === 'Escape' && this.mostrarClientes()) {
      event.preventDefault();
      this.mostrarClientes.set(false);
      this.indiceClienteActivo.set(-1);
    }
  }

  public activarClienteConMouse(indice: number): void {
    this.indiceClienteActivo.set(indice);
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
    const fechaEntrega = typeof valor === 'string' ? valor : '';
    const idProduccionAnterior = this.idProduccionSeleccionada();
    const idProduccionNueva = this.obtenerIdProduccionParaFecha(fechaEntrega);
    const cambioProduccion = idProduccionAnterior !== idProduccionNueva;
    const teniaProductos = this.pedidoModel().productos.length > 0;

    this.pedidoModel.update((pedido) => ({
      ...pedido,
      fecha_entrega: fechaEntrega,
      productos: cambioProduccion ? [] : pedido.productos,
    }));

    if (cambioProduccion && teniaProductos) {
      this.errorService.addNotification(
        NOTIFICATION_TYPES.WARNING,
        'Cambió la producción asociada; seleccioná nuevamente los productos',
      );
    }
  }

  public enviar(event: SubmitEvent): void {
    event.preventDefault();
    this.pedidoForm().markAsTouched();

    if (Object.keys(this.cantidadBorradores()).some((id) => this.cantidadInvalida(Number(id)))) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, 'Ingresá cantidades enteras en todos los productos');
      return;
    }

    const pedido = this.pedidoModel();
    const camposFaltantes: string[] = [];
    if (Number(pedido.id_cliente) < 1) {
      camposFaltantes.push('seleccionar un cliente');
    }
    if (!pedido.fecha_entrega.trim()) {
      camposFaltantes.push('elegir fecha y hora de entrega');
    }

    if (camposFaltantes.length > 0) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, `Falta ${camposFaltantes.join(' y ')}`);
      return;
    }

    if (this.restringirFechasProduccion() && !this.fechasProduccionAbiertas().has(pedido.fecha_entrega.slice(0, 10))) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, 'Seleccioná una fecha con producción abierta');
      return;
    }

    if (pedido.productos.length === 0) {
      this.errorService.addNotification(NOTIFICATION_TYPES.WARNING, 'Agregá al menos un producto al pedido');
      return;
    }

    const productosAsociados = new Set(
      (this.productosProduccionResource.value() ?? []).map((producto) => producto.id_producto),
    );
    if (pedido.productos.some((producto) => !productosAsociados.has(producto.id_producto))) {
      this.errorService.addNotification(
        NOTIFICATION_TYPES.WARNING,
        'Hay productos que no están asociados a la producción seleccionada. Volvé a seleccionarlos.',
      );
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

  public async cancelarFormulario(): Promise<void> {
    const inicial = this.pedidoInicial();
    const actual = this.pedidoModel();
    const productosIguales =
      actual.productos.length === inicial.productos.length &&
      actual.productos.every((linea) =>
        inicial.productos.some(
          (productoInicial) =>
            productoInicial.id_producto === linea.id_producto && productoInicial.cantidad === linea.cantidad,
        ),
      );
    const hayCambios =
      actual.id_cliente !== inicial.id_cliente ||
      actual.fecha_entrega !== inicial.fecha_entrega ||
      (actual.notas ?? '') !== (inicial.notas ?? '') ||
      !productosIguales;

    if (hayCambios) {
      const alert = await this.alertCtrl.create({
        header: '¿Descartar los cambios?',
        message: 'Se perderán los datos cargados en el pedido.',
        buttons: [
          { text: 'Seguir cargando', role: 'cancel' },
          { text: 'Descartar', role: 'destructive' },
        ],
      });
      await alert.present();
      const { role } = await alert.onDidDismiss();
      if (role !== 'destructive') return;
    }

    this.cancelar.emit();
  }
}
