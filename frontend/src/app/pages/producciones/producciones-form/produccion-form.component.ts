import { Component, CUSTOM_ELEMENTS_SCHEMA, effect, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { ProduccionInput } from '../../../models/produccion.model';

@Component({
  selector: 'app-produccion-form',
  templateUrl: './produccion-form.component.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormField],
})
export class ProduccionFormComponent {
  // Datos iniciales que recibe desde Crear o Editar
  datosIniciales = input<ProduccionInput>({
    fecha: '',
    numero: 1,
    inicio: 0,
    abierta: true,
  });

  // Eventos que emite hacia la página padre
  guardar = output<ProduccionInput>();
  cancelar = output<void>();

  // Modelo reactivo con Signal Forms
  modelo = signal<ProduccionInput>({
    fecha: '',
    numero: 1,
    inicio: 0,
    abierta: true,
  });

  produccionForm = form(this.modelo);

  constructor() {
    // Sincroniza el formulario cuando llegan datos iniciales (ej. en Editar)
    effect(() => {
      const datos = this.datosIniciales();
      this.modelo.set({
        fecha: datos.fecha ? datos.fecha.split('T')[0] : '',
        numero: datos.numero ?? 1,
        inicio: datos.inicio ?? 0,
        fecha_inicio: datos.fecha_inicio ?? null,
        fecha_fin: datos.fecha_fin ?? null,
        abierta: datos.abierta ?? true,
      });
    });
  }

  Guardar() {
    this.guardar.emit({
      ...this.modelo(),
      numero: Number(this.modelo().numero),
      inicio: Number(this.modelo().inicio),
    });
  }

  Cancelar() {
    this.cancelar.emit();
  }
}

