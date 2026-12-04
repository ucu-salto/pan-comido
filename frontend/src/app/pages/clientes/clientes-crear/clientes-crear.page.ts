import { Component, OnInit } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonInput,
  IonItem,
} from '@ionic/angular';

@Component({
  selector: 'app-clientes-crear',
  templateUrl: './clientes-crear.page.html',
  styleUrls: ['./clientes-crear.page.scss'],
  imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton],
})
export class ClientesCrearPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}