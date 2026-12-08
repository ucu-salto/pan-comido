import { Component, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ProductoFormForm } from '../../../component/producto-form/producto-form.form';
import { ProductosService, type ProductoInput } from '../../../services/api/productos.service';

@Component({
  selector: 'app-productos-editar',
  templateUrl: './productos-editar.page.html',
  styleUrl: './productos-editar.page.scss',
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar, RouterLink, ProductoFormForm],
})
export class ProductosEditarPage {
  public id_producto = input.required<string>();

  private productosService = inject(ProductosService);
  private router = inject(Router);

  public errorGuardado = signal<string | null>(null);

  public productoResource = resource({
    params: () => ({ id: Number(this.id_producto()) }),
    loader: ({ params }) => this.productosService.getById(params.id),
  });

  public async handleCancelar() {
    await this.router.navigate(['/admin/productos']);
  }

  public async handleGuardar(producto: ProductoInput) {
    this.errorGuardado.set(null);
    try {
      const nombre = producto.nombre.toLowerCase();
      const productos = await this.productosService.getAll();
      if (
        productos.some((p) => p.id_producto !== Number(this.id_producto()) && p.nombre.trim().toLowerCase() === nombre)
      ) {
        this.errorGuardado.set('Ya existe un producto con ese nombre.');
        return;
      }

      await this.productosService.update(Number(this.id_producto()), producto);
      await this.router.navigate(['/admin/productos']);
    } catch {
      this.errorGuardado.set('No se pudo guardar el producto. Intentá de nuevo.');
    }
  }
}
