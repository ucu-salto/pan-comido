import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionInput } from '../../../models/produccion.model';
import { IonButton, IonContent, IonToolbar,  } from '@ionic/angular';



@Component({
  selector: 'app-create',
  templateUrl: 'crear-producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ FormsModule, RouterLink, IonContent, IonToolbar, IonButton,  ],
})
export class Crear {
  private produccionesService = inject(ProduccionesService);
  private router = inject(Router);

    datosGenericos: ProduccionInput = {
    fecha: '', // Empieza vacío para obligar a elegir una fecha (o dejalo con la de hoy si preferís)
  };

  onFechaInput(event: any) {
    this.datosGenericos.fecha = event.detail.value ?? '';
  }

  async Guardar(datos: ProduccionInput) {
    if (!datos.fecha || datos.fecha.trim() === '') {
      return;
    }

    try {
      await this.produccionesService.create(datos);
      this.router.navigate(['/admin/producciones']);
    } catch (err) {
      console.error('Error al guardar producción:', err);
    }
  }

    Cancelar()
  {
    this.router.navigate(["/admin/producciones"]);
  }

}

