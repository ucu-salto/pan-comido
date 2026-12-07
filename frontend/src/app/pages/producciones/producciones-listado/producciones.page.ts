import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { Produccion } from '../../../models/produccion.model';
import { IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-get-all',
  templateUrl: './producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, RouterLink, IonContent, IonTitle, IonHeader, IonToolbar, IonCard, IonCardContent, IonButton, IonButtons, IonCardHeader],
})
export class ListarProducciones {
  produccionesResource = httpResource<Produccion[]>(
    () => 'http://localhost:3000/producciones'
  );

  // Recarga la lista automáticamente cada vez que vuelves de Crear o Editar
  ionViewWillEnter() {
    this.produccionesResource.reload();
  }
}


