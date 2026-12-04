import { Component } from '@angular/core';
import {
  IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonContent, IonHeader, IonInput, IonTextarea, IonTitle, IonToolbar,
} from '@ionic/angular';

@Component({
  selector: 'app-productos-editar',
  templateUrl: './productos-editar.page.html',
  styleUrl: './productos-editar.page.scss',
  imports: [
    IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
    IonContent, IonHeader, IonInput, IonTextarea, IonTitle, IonToolbar,
  ],
})
export class ProductosEditarPage {}