import { Component, effect, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import {
  IonGrid,
  IonRow,
  IonCol,
  IonInput,
  IonToggle,
  IonButton,
} from '@ionic/angular';
import { ProduccionInput } from '../../../models/produccion.model';

interface ProduccionFormModel {
  fecha: string;
  numero: number;
  inicio: number;
  abierta: boolean;
}

@Component({
  selector: 'app-produccion-form',
  templateUrl: './produccion-form.component.html',
  standalone: true,
  imports: [
    FormField,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonToggle,
    IonButton,
  ],
})
export class ProduccionFormComponent {
  datosIniciales = input<ProduccionInput>({
    fecha: '',
    numero: 1,
    inicio: 0,
    abierta: true,
  });

  guardar = output<ProduccionInput>();
  cancelar = output<void>();

  modelo = signal<ProduccionFormModel>({
    fecha: new Date().toISOString().split('T')[0],
    numero: 1,
    inicio: 0,
    abierta: true,
  });

  produccionForm = form(this.modelo);

  constructor() {
    effect(() => {
      const datos = this.datosIniciales();
      this.modelo.set({
        fecha: datos.fecha ? datos.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
        numero: datos.numero ?? 1,
        inicio: datos.inicio ?? 0,
        abierta: datos.abierta ?? true,
      });
    });
  }

  Guardar() {
    this.guardar.emit({
      fecha: this.modelo().fecha,
      numero: Number(this.modelo().numero),
      inicio: Number(this.modelo().inicio),
      abierta: Boolean(this.modelo().abierta),
    });
  }

  Cancelar() {
    this.cancelar.emit();
  }
}


