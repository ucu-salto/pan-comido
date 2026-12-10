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
import {
  logInOutline,
  logOutOutline,
  peopleOutline,
  personCircleOutline,
  personOutline,
  pricetagsOutline,
  receiptOutline,
  restaurantOutline,
  serverOutline,
  walletOutline,
} from 'ionicons/icons';

import { NotificationToast } from './component/notification/notification-toast/notification-toast.component';
import { AuthService } from './services/api/auth.service';

// Título que se muestra en la barra de arriba según la sección
const TITULOS_SECCION: Record<string, string> = {
  home: 'Inicio',
  productos: 'Productos',
  usuarios: 'Usuarios',
  ingredientes: 'Ingredientes',
  clientes: 'Clientes',
  deudores: 'Deudores',
  producciones: 'Producciones',
  pedidos: 'Pedidos',
  pagos: 'Pagos',
};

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

  // Título de la sección en la que está el usuario
  public titulo = signal('Pan Comido');

  constructor() {
    addIcons({
      logInOutline,
      logOutOutline,
      personCircleOutline,
      pricetagsOutline,
      peopleOutline,
      personOutline,
      walletOutline,
      restaurantOutline,
      serverOutline,
      receiptOutline,
    });
    this.router.events.subscribe(() => {
      this.enLogin.set(this.router.url.startsWith('/login'));
      this.titulo.set(this.tituloSeccion(this.router.url));
    });
  }

  // Toma la sección de la URL (ej: /admin/productos/crear -> productos)
  private tituloSeccion(url: string): string {
    const partes = url.split(/[/?#]/).filter((parte) => parte !== '');
    const seccion = partes[0] === 'admin' ? partes[1] : partes[0];
    return TITULOS_SECCION[seccion] ?? 'Pan Comido';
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