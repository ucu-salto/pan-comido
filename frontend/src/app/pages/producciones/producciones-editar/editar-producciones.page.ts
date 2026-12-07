import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionInput } from '../../../models/produccion.model';
import { IonCard, IonCardContent, IonContent, IonHeader, IonInput, IonItem, IonTitle, IonToggle, IonToolbar } from '@ionic/angular';
import { ProduccionFormComponent } from '../producciones-form/produccion-form.component';

@Component({
  selector: 'app-update',
  templateUrl: './editar-producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ProduccionFormComponent, FormsModule, RouterLink, IonHeader, IonTitle, IonContent, IonToolbar ],
})
export class Modificar implements OnInit {
  private produccionesService = inject(ProduccionesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id = 0;
  datosGenericos = signal<ProduccionInput>({
    fecha: '',
    numero: 1,
    inicio: 0,
    abierta: true,
  });

  async ngOnInit() 
  {
    this.id = Number(this.route.snapshot.paramMap.get('id_produccion'));
    const prod = await this.produccionesService.getById(this.id);
    this.datosGenericos.set(prod);
  }

  async Guardar(datos: ProduccionInput) 
  {
    await this.produccionesService.update(this.id, datos);
    this.router.navigate(['/admin/producciones']);
  }
  Cancelar()
  {
    this.router.navigate(['/admin/producciones'])
  }
}
