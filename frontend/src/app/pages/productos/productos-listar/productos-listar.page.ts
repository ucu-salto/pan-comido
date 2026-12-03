import { Component, inject, resource } from '@angular/core';
import { IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';
import { ProductosService } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-listar',
  templateUrl: './productos-listar.page.html',
  imports: [IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class ProductosPage {
  private productosService = inject(ProductosService);
  public productosResource = resource({
    loader: () => this.productosService.getAll(),
  });
}
