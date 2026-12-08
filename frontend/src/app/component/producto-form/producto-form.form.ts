import { Component, input, linkedSignal, output } from '@angular/core';
import { apply, form, FormField, FormRoot, required, schema, validate } from '@angular/forms/signals';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonGrid,
  IonInput,
  IonRow,
  IonText,
  IonTextarea,
} from '@ionic/angular';
import type { ProductoInput } from '../../services/api/productos.service';

// En el formulario los números pueden estar vacíos
export interface ProductoFormModel {
  nombre: string;
  descripcion: string | null;
  peso_masa_pronta: number | null;
  peso_unitario: number | null;
  precio_unitario: number | null;
  cantidad_por_lata: number | null;
}

const numeroPositivo = schema<number | null>((numero) => {
  required(numero, { message: 'Este campo es obligatorio' });
  validate(numero, ({ value }) => {
    const valor = value();
    return valor !== null && valor <= 0 ? { kind: 'min', message: 'Tiene que ser mayor a 0' } : undefined;
  });
});

const numeroEntero = schema<number | null>((numero) => {
  validate(numero, ({ value }) => {
    const valor = value();
    return valor !== null && !Number.isInteger(valor)
      ? { kind: 'entero', message: 'Tiene que ser un número entero' }
      : undefined;
  });
});

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.form.html',
  styleUrls: ['./producto-form.form.scss'],
  imports: [
    FormField,
    FormRoot,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonCol,
    IonGrid,
    IonInput,
    IonRow,
    IonText,
    IonTextarea,
  ],
})
export class ProductoFormForm {
  public titulo = input('Producto');
  public productoInicial = input.required<ProductoFormModel>();
  public mensajeError = input<string | null>(null);

  public guardar = output<ProductoInput>();
  public cancelar = output<void>();

  // copia editable: se reinicia cuando cambia productoInicial
  private modelo = linkedSignal(() => {
    const producto = this.productoInicial();
    return {
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? '',
      peso_masa_pronta: producto.peso_masa_pronta,
      peso_unitario: producto.peso_unitario,
      precio_unitario: producto.precio_unitario,
      cantidad_por_lata: producto.cantidad_por_lata,
    };
  });

  public productoForm = form(
    this.modelo,
    (producto) => {
      required(producto.nombre, { message: 'El nombre es obligatorio' });
      validate(producto.nombre, ({ value }) =>
        value() !== '' && value().trim() === ''
          ? { kind: 'required', message: 'El nombre es obligatorio' }
          : undefined,
      );
      apply(producto.peso_masa_pronta, numeroPositivo);
      apply(producto.peso_unitario, numeroPositivo);
      apply(producto.peso_unitario, numeroEntero);
      apply(producto.precio_unitario, numeroPositivo);
      apply(producto.cantidad_por_lata, numeroPositivo);
      apply(producto.cantidad_por_lata, numeroEntero);
    },
    { submission: { action: async () => this.emitGuardar() } },
  );

  private emitGuardar() {
    const { nombre, descripcion, peso_masa_pronta, peso_unitario, precio_unitario, cantidad_por_lata } =
      this.modelo();

    if (
      peso_masa_pronta === null ||
      peso_unitario === null ||
      precio_unitario === null ||
      cantidad_por_lata === null
    ) {
      return;
    }

    this.guardar.emit({
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      peso_masa_pronta,
      peso_unitario,
      precio_unitario,
      cantidad_por_lata,
    });
  }
}
