import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ProductoFormForm, type ProductoFormModel } from '../../../component/producto-form/producto-form.form';
import { ProductosService, type ProductoInput } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-crear',
  templateUrl: './productos-crear.page.html',
  styleUrl: './productos-crear.page.scss',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, ProductoFormForm],
})
export class ProductosCrearPage {
  private productosService = inject(ProductosService);
  private router = inject(Router);

  public errorGuardado = signal<string | null>(null);

  public productoVacio: ProductoFormModel = {
    nombre: '',
    descripcion: '',
    peso_masa_pronta: null,
    peso_unitario: null,
    precio_unitario: null,
    cantidad_por_lata: null,
  };

  public async handleCancelar() {
    await this.router.navigate(['/admin/productos']);
  }

  public async handleGuardar(producto: ProductoInput) {
    this.errorGuardado.set(null);
    try {
      const nombre = producto.nombre.toLowerCase();
      const productos = await this.productosService.getAll();
      if (productos.some((p) => p.nombre.trim().toLowerCase() === nombre)) {
        this.errorGuardado.set('Ya existe un producto con ese nombre.');
        return;
      }

      await this.productosService.create(producto);
      await this.router.navigate(['/admin/productos']);
    } catch {
      this.errorGuardado.set('No se pudo crear el producto. Intentá de nuevo.');
    }
  }
}
