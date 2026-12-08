import { Component, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ProductosService } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-ver',
  templateUrl: './productos-ver.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
})
export class ProductosVerPage {
  public id_producto = input.required<string>();

  private productosService = inject(ProductosService);

  public productoResource = resource({
    params: () => ({ id: Number(this.id_producto()) }),
    loader: ({ params }) => this.productosService.getById(params.id),
  });
}
