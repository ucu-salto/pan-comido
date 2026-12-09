import { Component, effect, input, output, signal } from '@angular/core';
import { form, FormField, required, min} from '@angular/forms/signals';
import {
  IonGrid,
  IonRow,
  IonCol,
  IonInput,
  IonToggle,
  IonButton,
} from '@ionic/angular';
import { ProduccionInput } from '../../models/produccion.model';

interface ProduccionFormModel {
  fecha: string;
  numero: number;
  inicio: number;
  fecha_fin: string;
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
    fecha_fin: ''
  });

  produccionForm = form(this.modelo, (schema) => {
    required(schema.fecha, {message: 'La fecha es un campo obligatorio'});
    required(schema.inicio, {message: 'El inicio es un campo obligatorio'});
    min(schema.inicio , 1,  {message: 'El numero de inicio tiene que ser mayor o igual que 1'})
    required(schema.fecha_fin, {message: 'Establecer la fecha limite de la producción es un campo obligatorio'})
  });

  cambiarAbierta(checked: boolean)
  {
    this.modelo.update((m) => ({...m, abierta: checked}))
  }

  constructor() {
    effect(() => {
      const datos = this.datosIniciales();
      this.modelo.set({
        fecha: datos.fecha ? datos.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
        numero: datos.numero ?? 1,
        inicio: datos.inicio ?? 0,
        fecha_fin: datos.fecha_fin ? datos.fecha_fin.slice(0, 16) : '',
        abierta: datos.abierta ?? !datos.fecha_inicio,
        
      });
    });
  }

    Guardar() {
    const estaAbierta = Boolean(this.modelo().abierta);
    const fechaLimite = this.modelo().fecha_fin ? new Date(this.modelo().fecha_fin).toISOString() : null
    this.guardar.emit({
      fecha: this.modelo().fecha,
      numero: Number(this.modelo().numero),
      inicio: Number(this.modelo().inicio),
      fecha_inicio: estaAbierta ? null : new Date().toISOString(),
      fecha_fin: fechaLimite
    });
  }


  Cancelar() {
    this.cancelar.emit();
  }
}


