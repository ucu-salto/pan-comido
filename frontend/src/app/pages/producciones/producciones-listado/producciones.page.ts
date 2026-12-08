import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { Produccion } from '../../../models/produccion.model';
import { AlertController, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { environment } from '../../../../environments/environment';


@Component({
  selector: 'app-get-all',
  templateUrl: './producciones.page.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, RouterLink, IonContent, IonTitle, IonHeader, IonToolbar, IonCardTitle, IonCard, IonCardContent, IonButton, IonButtons, IonCardHeader],
})
export class ListarProducciones implements OnInit {
  private produccionesService = inject(ProduccionesService)
  private alertController = inject(AlertController);
  produccionesResource = httpResource<Produccion[]>(
    () => environment.apiUrl + '/producciones'
  );

  // Recarga la lista automáticamente cada vez que vuelves de Crear o Editar
  ngOnInit(): void
  {
    this.produccionesResource.reload();
  }
  ionViewWillEnter(): void
  {
    this.produccionesResource.reload();
  }
  async Eliminar(prod: Produccion): Promise<void>
  {
    const alerta = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Querés borrar la producción #${prod.numero}? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Borrar', role: 'destructive' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'destructive') {
      return;
    }

    try {
      await this.produccionesService.delete(prod.id_produccion);
      this.produccionesResource.reload();
    } catch {
      const alertaError = await this.alertController.create({
        header: 'No se pudo borrar',
        message: 'Puede que la producción esté asociada a pedidos.',
        buttons: ['Aceptar'],
      });
      await alertaError.present();
    }
  }
}


