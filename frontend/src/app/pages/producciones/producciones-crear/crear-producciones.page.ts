import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionInput } from '../../../models/produccion.model';
import { AlertController, IonButton, IonContent } from '@ionic/angular';

@Component({
  selector: 'app-create',
  templateUrl: 'crear-producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormsModule, IonContent, IonButton],
})
export class Crear {
  private produccionesService = inject(ProduccionesService);
  private router = inject(Router);
  private alertController = inject(AlertController);

  datosGenericos: ProduccionInput = {
    fecha: '',
  };
  guardando = false;

  onFechaInput(event: any) {
    this.datosGenericos.fecha = event.detail?.value ?? '';
  }

  async Guardar(datos: ProduccionInput = this.datosGenericos) {
    const fecha = (datos?.fecha || this.datosGenericos.fecha || '').trim();

    if (!fecha || this.guardando) {
      if (!fecha) await this.mostrarError('Debés seleccionar una fecha antes de guardar.');
      return;
    }

    this.guardando = true;
    try {
      await this.produccionesService.create({ fecha });
      const ok = await this.alertController.create({
        header: 'Producción creada',
        message: 'Nueva producción guardada.',
        buttons: ['Aceptar'],
      });
      await ok.present();
      await ok.onDidDismiss();
      this.router.navigate(['/admin/producciones']);
    } catch (err: any) {
      const mensaje =
        err?.error?.message || 'No se pudo crear la producción para la fecha seleccionada.';
      await this.mostrarError(mensaje);
    } finally {
      this.guardando = false;
    }
  }

  private async mostrarError(mensaje: string) {
    const alert = await this.alertController.create({
      header: 'No se pudo crear',
      message: mensaje,
      buttons: ['Entendido'],
    });
    await alert.present();
  }

  Cancelar() {
    this.router.navigate(['/admin/producciones']);
  }
}

