import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonAlert,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  AlertController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { playOutline, trashOutline, addOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { Produccion } from '../../../models/produccion.model';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';
import { AuthService } from '../../../services/api/auth.service';
import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-producciones',
  templateUrl: './producciones.page.html',
  styleUrl: './producciones.page.scss',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonContent,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonAlert,
    IonSegment,
    IonSegmentButton,
    IonLabel,
  ],
})
export class ListarProducciones implements OnInit {
  private produccionesService = inject(ProduccionesService);
  private cdref = inject(ChangeDetectorRef);
  private alertController = inject(AlertController);
  private router = inject(Router);
  private produccionpedidoService = inject(ProduccionPedidosService);
  private authService = inject(AuthService);
  private errorService = inject(ErrorService);

  producciones: Produccion[] = [];
  esPanadero = false;
  mostrarAvisoError = false;
  mensajeError = 'No se pudo eliminar la producción.';
  filtroAdmin: 'hoy' | 'pasadas' | 'futuras' = 'hoy';
  private cargando = false;

  constructor() {
    addIcons({ playOutline, trashOutline, addOutline });
  }

  ngOnInit() {
    this.cargarProducciones();
  }

  ionViewWillEnter() {
    this.cargarProducciones();
  }

  async cargarProducciones() {
    if (this.cargando) return;
    this.cargando = true;

    try {
      const rol = this.authService.usuario()?.rol ?? localStorage.getItem('rol');
      this.esPanadero = rol === 'PANADERO';

      if (this.esPanadero) {
        const hoy = await this.produccionesService.getAll('hoy');
        this.producciones = this.ordenarAscendente(hoy);
      } else {
        const filtradas = await this.produccionesService.getAll(this.filtroAdmin);
        this.producciones = this.ordenarAscendente(filtradas);
      }

      this.cdref.detectChanges();
    } catch (err) {
      console.error('Error al cargar:', err);
    } finally {
      this.cargando = false;
    }
  }

  async cambiarFiltro(event: any) {
    this.filtroAdmin = event.detail.value;
    await this.cargarProducciones();
  }

  private ordenarAscendente(lista: Produccion[]): Produccion[] {
    return [...lista].sort((a, b) => {
      const fechaA = new Date(a.fecha).getTime();
      const fechaB = new Date(b.fecha).getTime();

      if (fechaA !== fechaB) {
        return fechaA - fechaB;
      }

      return a.numero - b.numero;
    });
  }

  hayAlgunProductoElaborado(): boolean {
    return this.produccionesService.getProductosElaboradosHoy().size > 0;
  }

  async iniciar(prod: Produccion) {
    try {
      await this.produccionesService.iniciar(prod);
      await this.cargarProducciones();
    } catch (err: any) {
      this.errorService.addErrorFromError(err);
    }
  }

  async confirmarAbortar(prod: Produccion) {
    const alert = await this.alertController.create({
      header: '¿Abortar producción?',
      message: `Se cancelará el progreso de la Producción #${prod.numero} y volverá a estado Abierta.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sí, abortar',
          role: 'destructive',
          handler: async () => {
            try {
              await this.produccionesService.abortar(prod.id_produccion);
              await this.cargarProducciones();
            } catch (err) {
              console.error('Error al abortar producción:', err);
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async Eliminar(id: number) {
    try {
      await this.produccionesService.delete(id);
      await this.cargarProducciones();
    } catch (err: any) {
      console.error('Error al eliminar:', err);
      // Muestra el motivo real devuelto por la API.
      this.mensajeError = err?.error?.message || err?.message || 'No se pudo eliminar la producción.';
      this.mostrarAvisoError = true;
      this.cdref.detectChanges();
    }
  }

  async confirmarEliminar(prod: Produccion) {
    const alert = await this.alertController.create({
      header: 'Eliminar producción',
      message: '¿Está seguro de que desea eliminar esta producción?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.Eliminar(prod.id_produccion);
          },
        },
      ],
    });
    await alert.present();
  }

  obtenerEstado(prod: Produccion): 'Abierta' | 'Programada' | 'En curso' | 'Cerrada' {
    if (!prod.fecha_inicio) {
      return 'Abierta';
    }

    if (prod.fecha_fin) {
      return 'Cerrada';
    }

    const raw = String(prod.fecha_inicio);
    const fechaUtc = raw.endsWith('Z') || raw.includes('+') ? raw : `${raw}Z`;
    const ahora = new Date();
    const inicio = new Date(fechaUtc);

    if (ahora < inicio) {
      return 'Programada';
    }

    return 'En curso';
  }

  async mostrarAlertaNoEliminable() {
    const alert = await this.alertController.create({
      header: 'No se puede eliminar',
      message: 'Esta producción tiene pedidos asociados y no puede ser eliminada.',
      buttons: ['Entendido'],
    });
    await alert.present();
  }

  async anotar(prod: any) {
    if (prod.id_pedido) {
      this.router.navigate(['/admin/pedidos/producciones', prod.id_produccion, 'pedidos', prod.id_pedido]);
    } else {
      const pedidos = await this.produccionpedidoService.getPedidosProductos(prod.id_produccion);
      if (pedidos.length > 0) {
        this.router.navigate(['/admin/pedidos/producciones', prod.id_produccion, 'pedidos', pedidos[0].id_pedido]);
      }
    }
  }
}
