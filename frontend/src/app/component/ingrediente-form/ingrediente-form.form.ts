import { Component, input, linkedSignal, output } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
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
} from '@ionic/angular';

import type { IngredienteInput } from '../../models/ingredientes.model';

@Component({
  selector: 'app-ingrediente-form',
  templateUrl: './ingrediente-form.form.html',
  styleUrls: ['./ingrediente-form.form.scss'],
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
  ],
})
export class IngredienteFormComponent {
  public titulo = input('Ingrediente');
  public ingredienteInicial = input.required<IngredienteInput>();
  public mensajeError = input<string | null>(null);
  // la página lo pone en true mientras espera a la API: deshabilita Guardar
  public guardando = input(false);

  public guardar = output<IngredienteInput>();
  public cancelar = output<void>();

  // copia editable: se reinicia cuando cambia ingredienteInicial
  private modelo = linkedSignal<IngredienteInput>(() => ({
    nombre: this.ingredienteInicial().nombre,
  }));

  public ingredienteForm = form(
    this.modelo,
    (ingrediente) => {
      required(ingrediente.nombre, { message: 'El nombre es obligatorio' });
      validate(ingrediente.nombre, ({ value }) =>
        value() !== '' && value().trim() === '' ? { kind: 'required', message: 'El nombre es obligatorio' } : undefined,
      );
    },
    { submission: { action: async () => this.emitGuardar() } },
  );

  private emitGuardar() {
    this.guardar.emit({ nombre: this.modelo().nombre.trim() });
  }
}
