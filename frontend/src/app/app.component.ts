import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonList,
  IonMenuToggle,
  IonItem,
  IonLabel,
  IonIcon,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonTitle,
  IonRouterOutlet
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logInOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';

import { NotificationToast } from './component/notification/notification-toast/notification-toast.component';
import { AuthService } from './services/api/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonList,
    IonMenuToggle,
    IonItem,
    IonLabel,
    IonIcon,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonRouterOutlet,
    NotificationToast
  ]
})
export class AppComponent {

  private router = inject(Router);
  private authService = inject(AuthService);

  // En el login no se muestran el menú ni la barra de arriba
  public enLogin = signal(false);

  constructor() {
    addIcons({ logInOutline, logOutOutline, personCircleOutline });
    this.router.events.subscribe(() => this.enLogin.set(this.router.url.startsWith('/login')));
  }

  public estaLogueado(): boolean {
    return !!localStorage.getItem('access_token');
  }

  public nombreUsuario() {
    return localStorage.getItem('username');
  }

  public async ingresar() {
    await this.router.navigate(['/login']);
  }

  public async logout() {
    try {
      await this.authService.logout();
    } catch {
      // aunque falle la API, la sesión ya se borró del navegador
    }
    await this.router.navigate(['/login']);
  }
}