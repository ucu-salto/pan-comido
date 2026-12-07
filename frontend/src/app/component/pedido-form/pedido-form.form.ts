import { Component, computed, inject, input, linkedSignal, output, resource, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonGrid,
  IonRow,
  IonCol,
  IonTextarea,
} from '@ionic/angular';
import type { PedidoInput } from '../../models/pedidos-models';
import { ClientesService } from '../../services/api/services/api/clientes.service';
import { ProduccionesService } from '../../services/api/producciones.service';
import { ProductosService } from '../../services/api/productos.service';

@Component({
  selector: 'app-pedido-form',
  templateUrl: './pedido-form.form.html',
  imports: [
    FormField,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardTitle,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonGrid,
    IonRow,
    IonCol,
    IonTextarea,
  ],
})
export class PedidoFormForm {
  private clientesService = inject(ClientesService);
  private produccionesService = inject(ProduccionesService);
  private productosService = inject(ProductosService);

  public pedidoInicial = input<PedidoInput>({
    id_cliente: 0,
    id_produccion: 0,
    fecha_entrega: '',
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

  public errorValidacion = signal<string | null>(null);
  public productoSeleccionado = signal<number | null>(null);
  public cantidadSeleccionada = signal<number | string>(1);
  public guardar = output<PedidoInput>();
  public cancelar = output<void>();

  public clientesResource = resource({
    loader: async () => this.clientesService.getAll(),
  });

  public produccionesResource = resource({
    loader: async () => this.produccionesService.getAll(),
  });

  public productosResource = resource({
    loader: async () => this.productosService.getAll(),
  });

  public totalEstimado = computed(() => {
    const productosDisponibles = this.productosResource.value() ?? [];
    return this.pedidoModel().productos.reduce((total, linea) => {
      const producto = productosDisponibles.find((item) => item.id_producto === linea.id_producto);
      return total + (producto?.precio_unitario ?? 0) * linea.cantidad;
    }, 0);
  });

  public agregarProducto(): void {
    this.errorValidacion.set(null);
    const idProducto = Number(this.productoSeleccionado());
    const cantidad = Number(this.cantidadSeleccionada());
    const productoDisponible = (this.productosResource.value() ?? []).find(
      (item) => item.id_producto === idProducto && item.activo,
    );

    if (!Number.isInteger(idProducto) || idProducto < 1 || !productoDisponible) {
      this.errorValidacion.set('Seleccioná un producto activo');
      return;
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      this.errorValidacion.set('La cantidad debe ser un número entero mayor a cero');
      return;
    }

    this.pedidoModel.update((pedido) => {
      const lineaExistente = pedido.productos.some((linea) => linea.id_producto === idProducto);
      return {
        ...pedido,
        productos: lineaExistente
          ? pedido.productos.map((linea) =>
              linea.id_producto === idProducto ? { ...linea, cantidad: linea.cantidad + cantidad } : linea,
            )
          : [...pedido.productos, { id_producto: idProducto, cantidad }],
      };
    });

    this.productoSeleccionado.set(null);
    this.cantidadSeleccionada.set(1);
  }

  public actualizarProductoSeleccionado(valor: unknown): void {
    this.productoSeleccionado.set(valor === null || valor === undefined ? null : Number(valor));
  }

  public actualizarCantidadSeleccionada(valor: string | null | undefined): void {
    this.cantidadSeleccionada.set(valor ?? '');
  }

  public quitarProducto(idProducto: number): void {
    this.pedidoModel.update((pedido) => ({
      ...pedido,
      productos: pedido.productos.filter((linea) => linea.id_producto !== idProducto),
    }));
  }

  public nombreProducto(idProducto: number): string {
    return (
      (this.productosResource.value() ?? []).find((producto) => producto.id_producto === idProducto)?.nombre ??
      `Producto #${idProducto}`
    );
  }

  public precioProducto(idProducto: number): number {
    return (
      (this.productosResource.value() ?? []).find((producto) => producto.id_producto === idProducto)?.precio_unitario ??
      0
    );
  }

  public enviar(event: SubmitEvent): void {
    event.preventDefault();
    this.errorValidacion.set(null);
    this.pedidoForm().markAsTouched();

    const pedido = this.pedidoModel();
    if (!this.pedidoForm().valid() || pedido.id_cliente < 1 || pedido.id_produccion < 1) {
      this.errorValidacion.set('Completa el cliente, la producción y la fecha de entrega');
      return;
    }

    if (pedido.productos.length === 0) {
      this.errorValidacion.set('Agregá al menos un producto al pedido');
      return;
    }

    const fechaEntrega = new Date(pedido.fecha_entrega);
    if (Number.isNaN(fechaEntrega.getTime())) {
      this.errorValidacion.set('Ingresá una fecha de entrega válida');
      return;
    }

    this.guardar.emit({
      id_cliente: Number(pedido.id_cliente),
      id_produccion: Number(pedido.id_produccion),
      fecha_entrega: fechaEntrega.toISOString(),
      productos: pedido.productos.map((producto) => ({
        id_producto: Number(producto.id_producto),
        cantidad: Number(producto.cantidad),
      })),
    });
  }

  public cancelarFormulario(): void {
    this.cancelar.emit();
  }
}
