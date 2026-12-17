import { Component, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRow,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { ProductosService } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-ver',
  templateUrl: './productos-ver.page.html',
  styleUrl: './productos-ver.page.scss',
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonImg,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonRow,
    IonSpinner,
    IonText,
  ],
})
export class ProductosVerPage {
  public id_producto = input.required<string>();

  private productosService = inject(ProductosService);

  public productoResource = resource({
    params: () => ({ id: Number(this.id_producto()) }),
    loader: ({ params }) => this.productosService.getById(params.id),
  });

  public ingredientesResource = resource({
    params: () => ({ id: Number(this.id_producto()) }),
    loader: ({ params }) => this.productosService.getIngredientes(params.id),
  });

  // true si el producto no tiene imagen en assets/images/productos
  public sinImagen = signal(false);

  // Si no existe la imagen del producto, se muestra sin-imagen.jpg
  public imagenPorDefecto() {
    this.sinImagen.set(true);
  }
}
