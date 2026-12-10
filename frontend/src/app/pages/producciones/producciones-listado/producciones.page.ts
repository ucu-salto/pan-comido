import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonContent, IonButton, IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { playOutline, trashOutline, addOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { Produccion } from '../../../models/produccion.model';
import { IonAlert, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-producciones',
  templateUrl: './producciones.page.html',
  styleUrl: './producciones.page.scss',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    IonContent, IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent, IonAlert
]
})
export class ListarProducciones implements OnInit{
  private produccionesService = inject(ProduccionesService);
  private cdref = inject(ChangeDetectorRef)
  private alertController = inject(AlertController);
  producciones: any[] = [];

  constructor() {
    addIcons({ playOutline, trashOutline, addOutline });
  }

  ngOnInit(){
    this.cargarProducciones();
  }

  ionViewWillEnter() {
    this.cargarProducciones();
  }

    async cargarProducciones() {
    try {
      this.producciones = await this.produccionesService.getAll();
      this.cdref.detectChanges();
    } catch (err) {
      console.error('Error al cargar:', err);
    }
  }

  async iniciar(prod: Produccion) {
    try {
      await this.produccionesService.iniciar(prod);
      await this.cargarProducciones();
    } catch (err) {
      console.error('Error al iniciar producción:', err);
    }
  }

  mostrarAvisoError = false;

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

    const ahora = new Date();
    const ahoraLocal = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    const inicio = new Date(prod.fecha_inicio);

    // Si todavía no llegó el día/hora programada de inicio:
    if (ahoraLocal < inicio) {
      return 'Programada';
    }

    // Si ya pasó el día/hora de fin:
    if (prod.fecha_fin) {
      const fin = new Date(prod.fecha_fin);
      if (ahoraLocal >= fin) {
        return 'Cerrada';
      }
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


}

