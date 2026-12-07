import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionInput } from '../../../models/produccion.model';
import { IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonInput, IonItem, IonTitle, IonToggle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-create',
  templateUrl: 'crear-producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormsModule, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonInput, IonItem, IonToggle, IonButton],
})
export class Crear {
  private produccionesService = inject(ProduccionesService);
  private router = inject(Router);

  form: ProduccionInput = {
    fecha: '',
    numero: 1,
    inicio: 0,
    abierta: true,
  };

  async guardar() {

      await this.produccionesService.create(this.form);
      this.router.navigate(['/admin/producciones']);
  }
}