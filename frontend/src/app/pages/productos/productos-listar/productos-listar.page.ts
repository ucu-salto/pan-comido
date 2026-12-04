import { Component, inject, resource } from '@angular/core';
import {
  IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonContent, IonHeader, IonTitle, IonToolbar,
} from '@ionic/angular';
import { ProductosService } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-listar',
  templateUrl: './productos-listar.page.html',
  styleUrl: './productos-listar.page.scss',
  imports: [
    IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonContent, IonHeader, IonTitle, IonToolbar,
  ],
})
export class ProductosPage {
  private productosService = inject(ProductosService);
  public productosResource = resource({
    loader: () => this.productosService.getAll(),
  });
}