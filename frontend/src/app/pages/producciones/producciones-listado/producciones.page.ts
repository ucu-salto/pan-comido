import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { Produccion } from '../../../models/produccion.model';
import { IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ProduccionesService } from '../../../services/api/producciones.service';


@Component({
  selector: 'app-get-all',
  templateUrl: './producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, RouterLink, IonContent, IonTitle, IonHeader, IonToolbar, IonCardTitle, IonCard, IonCardContent, IonButton, IonButtons, IonCardHeader],
})
export class ListarProducciones {
  private produccionesService = inject(ProduccionesService)
  produccionesResource = httpResource<Produccion[]>(
    () => 'http://localhost:3000/producciones'
  );

  // Recarga la lista automáticamente cada vez que vuelves de Crear o Editar
  ngOnInit() 
  {
    this.produccionesResource.reload();
  }
  ionViewWillEnter()
  {
    this.produccionesResource.reload();
  }
  async Eliminar(id: number)
  {
    await this.produccionesService.delete(id);
    this.produccionesResource.reload();
  }
}


