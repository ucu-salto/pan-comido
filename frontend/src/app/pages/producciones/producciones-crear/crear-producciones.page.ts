import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionInput } from '../../../models/produccion.model';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ProduccionFormComponent } from '../producciones-form/produccion-form.component';


import { form } from '@angular/forms/signals';


@Component({
  selector: 'app-create',
  templateUrl: 'crear-producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ProduccionFormComponent, FormsModule, RouterLink, IonTitle, IonHeader, IonToolbar, IonContent],
})
export class Crear {
  private produccionesService = inject(ProduccionesService);
  private router = inject(Router);

  datosGenericos: ProduccionInput = {
    fecha: new Date().toISOString().split('T')[0],
    numero: 1,
    inicio: 0,
    abierta: true,
  };

  async Guardar(datos: ProduccionInput) 
  {
      await this.produccionesService.create(datos);
      this.router.navigate(['/admin/producciones']);
  }
  Cancelar()
  {
    this.router.navigate(["/admin/producciones"]);
  }
}
