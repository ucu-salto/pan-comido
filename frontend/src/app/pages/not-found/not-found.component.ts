import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonRouterLink } from '@ionic/angular';

@Component({
  selector: 'app-not-found',
  imports: [IonButton, IonContent, IonRouterLink, RouterLink],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {}