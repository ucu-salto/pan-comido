import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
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
  IonRouterOutlet,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  keyOutline,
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
import type { Usuario } from './models/usuarios-models';
import { AuthService } from './services/api/auth.service';

type Rol = Usuario['rol'];

// Una opción del menú y los roles que la ven
interface OpcionMenu {
  titulo: string;
  url: string;
  icono: string;
  roles: Rol[];
}

// Opciones del menú según el rol.
// En la url, :id_usuario se cambia por el id del usuario logueado.
const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Productos', url: '/admin/productos', icono: 'pricetags-outline', roles: ['ADMIN'] },
  { titulo: 'Usuarios', url: '/admin/usuarios', icono: 'people-outline', roles: ['ADMIN'] },
  { titulo: 'Ingredientes', url: '/admin/ingredientes', icono: 'restaurant-outline', roles: ['ADMIN'] },
  { titulo: 'Clientes', url: '/admin/clientes', icono: 'person-outline', roles: ['ADMIN'] },
  { titulo: 'Deudores', url: '/admin/deudores', icono: 'wallet-outline', roles: ['ADMIN'] },
  { titulo: 'Producciones', url: '/admin/producciones', icono: 'server-outline', roles: ['ADMIN', 'PANADERO'] },
  { titulo: 'Pedidos', url: '/admin/pedidos', icono: 'receipt-outline', roles: ['ADMIN', 'RECEPCION'] },
  { titulo: 'Mis datos', url: '/mis-datos', icono: 'person-outline', roles: ['CLIENTE'] },
  {
    titulo: 'Cambiar contraseña',
    url: '/cambiar-password',
    icono: 'key-outline',
    roles: ['ADMIN', 'PANADERO', 'RECEPCION', 'CLIENTE'],
  },
  { titulo: 'Mis pedidos', url: '/clientes/:id_usuario/pedidos', icono: 'receipt-outline', roles: ['CLIENTE'] },
  { titulo: 'Crear pedido', url: '/admin/pedidos/crear', icono: 'add-circle-outline', roles: ['RECEPCION'] },
  { titulo: 'Crear pedido', url: '/clientes/:id_usuario/pedidos/crear', icono: 'add-circle-outline', roles: ['CLIENTE'] },
];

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
    NotificationToast,
  ],
})
export class AppComponent {
  private router = inject(Router);
  private authService = inject(AuthService);

  public enLogin = signal(false);

  public title = inject(Title);

  // Usuario logueado (sale del access token)
  public usuario = computed(() => this.authService.usuario());

  // Opciones del menú que puede ver el usuario logueado
  public opcionesMenu = computed(() => {
    const usuario = this.usuario();
    if (!usuario) {
      return [];
    }
    const opciones = OPCIONES_MENU.filter((opcion) => opcion.roles.includes(usuario.rol));
    return opciones.map((opcion) => ({
      ...opcion,
      url: opcion.url.replace(':id_usuario', String(usuario.id_usuario)),
      // Si otra opción del menú está "adentro" de esta (ej: /admin/pedidos y /admin/pedidos/crear),
      // esta solo se marca con la url exacta, así no quedan las dos marcadas
      exacta: opciones.some((otra) => otra.url.startsWith(opcion.url + '/')),
    }));
  });

  constructor() {
    addIcons({
      addCircleOutline,
      keyOutline,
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
    });
  }

  public readonly estaLogueado = computed(() => {
    return !!this.authService.usuario();
  });

  public readonly nombreUsuario = computed(() => {
    return this.authService.usuario()?.username;
  });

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
