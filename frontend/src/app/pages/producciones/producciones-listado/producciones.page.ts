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
  AlertController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { playOutline, trashOutline, addOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { Produccion } from '../../../models/produccion.model';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';
import { AuthService } from '../../../services/api/auth.service';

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
  ],
})
export class ListarProducciones implements OnInit {
  private produccionesService = inject(ProduccionesService);
  private cdref = inject(ChangeDetectorRef);
  private alertController = inject(AlertController);
  private router = inject(Router);
  private produccionpedidoService = inject(ProduccionPedidosService);
  private authService = inject(AuthService);

  producciones: any[] = [];
  esPanadero = false;
  mostrarAvisoError = false;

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
    try {
      let todas = await this.produccionesService.getAll();

      // Generamos automáticamente las fechas faltantes de los próximos 7 días
      const seCrearonNuevas = await this.asegurarProximos7Dias(todas);
      if (seCrearonNuevas) {
        todas = await this.produccionesService.getAll();
      }

      // Detectamos si el usuario logueado tiene rol PANADERO
      const rol = this.authService.getUsuario()?.rol ?? localStorage.getItem('rol');
      this.esPanadero = rol === 'PANADERO';

      if (this.esPanadero) {
        const ahora = new Date();
        const hoyStr = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
          .toISOString()
          .split('T')[0];

        this.producciones = todas.filter((prod: any) => {
          if (!prod.fecha) return false;
          const fechaProdStr = new Date(prod.fecha).toISOString().split('T')[0];
          return fechaProdStr === hoyStr;
        });
      } else {
        this.producciones = todas;
      }

      this.cdref.detectChanges();
    } catch (err) {
      console.error('Error al cargar:', err);
    }
  }

  // Este método va AFUERA de cargarProducciones(), como método independiente de la clase
  private async asegurarProximos7Dias(existentes: Produccion[]): Promise<boolean> {
    const ahora = new Date();
    const fechasExistentes = new Set(
      existentes
        .filter((p) => p.fecha)
        .map((p) => new Date(p.fecha).toISOString().split('T')[0])
    );

    let seCreoAlguna = false;

    for (let i = 0; i < 7; i++) {
      const dia = new Date(ahora);
      dia.setDate(ahora.getDate() + i);
      const diaStr = new Date(dia.getTime() - dia.getTimezoneOffset() * 60000)
        .toISOString()
        .split('T')[0];

      if (!fechasExistentes.has(diaStr)) {
        await this.produccionesService.create({ fecha: diaStr } as any);
        seCreoAlguna = true;
      }
    }

    return seCreoAlguna;
  }

    esDeHoy(prod: Produccion): boolean {
    if (!prod.fecha) return false;

    const ahora = new Date();
    const hoyStr = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];

    const fechaProdStr = new Date(prod.fecha).toISOString().split('T')[0];
    return fechaProdStr === hoyStr;
  }


  async iniciar(prod: Produccion) {
    try {
      await this.produccionesService.iniciar(prod);
      await this.cargarProducciones();
    } catch (err) {
      console.error('Error al iniciar producción:', err);
    }
  }

  async Eliminar(id: number) {
    try {
      await this.produccionesService.delete(id);
      await this.cargarProducciones();
    } catch (err) {
      console.error('Error al eliminar:', err);
      this.mostrarAvisoError = true;
      this.cdref.detectChanges();
    }
  }

  obtenerEstado(prod: Produccion): 'Abierta' | 'Programada' | 'En curso' | 'Cerrada' {
    if (!prod.fecha_inicio) {
      return 'Abierta';
    }

    if (prod.fecha_fin) {
      return 'Cerrada';
    }

    const ahora = new Date();
    const ahoraLocal = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    const inicio = new Date(prod.fecha_inicio);

    if (ahoraLocal < inicio) {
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
