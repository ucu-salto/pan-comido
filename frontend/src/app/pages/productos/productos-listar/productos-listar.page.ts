import { Component, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonImg,
  IonRow,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, eyeOutline, trashOutline } from 'ionicons/icons';
import { ProductosService, type Producto } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-listar',
  templateUrl: './productos-listar.page.html',
  styleUrl: './productos-listar.page.scss',
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonIcon,
    IonImg,
    IonRow,
    IonSpinner,
    IonText,
  ],
})
export class ProductosPage {
  private productosService = inject(ProductosService);
  public productosResource = resource({
    loader: () => this.productosService.getAll(),
  });
  private alertController = inject(AlertController);
  // ids de los productos que no tienen imagen en assets/images/productos
  public sinImagen = signal<number[]>([]);

  constructor() {
    addIcons({ addOutline, createOutline, eyeOutline, trashOutline });
  }

  // Ionic guarda la página en memoria: se recarga la lista cada vez que se vuelve a entrar
  public ionViewWillEnter() {
    this.productosResource.reload();
  }

  // Si no existe la imagen del producto, se muestra sin-imagen.jpg
  public imagenPorDefecto(producto: Producto) {
    if (!this.sinImagen().includes(producto.id_producto)) {
      this.sinImagen.update((ids) => [...ids, producto.id_producto]);
    }
  }

  public async confirmarEliminacion(producto: Producto) {
    const alerta = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Querés borrar ${producto.nombre}? Esta acción no se puede deshacer.`,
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
      await this.productosService.delete(producto.id_producto);
      this.productosResource.reload();
    } catch {
      const alertaError = await this.alertController.create({
        header: 'No se pudo borrar',
        message: 'Puede que el producto esté usado en pedidos o recetas.',
        buttons: ['Aceptar'],
      });
      await alertaError.present();
    }
  }
}
