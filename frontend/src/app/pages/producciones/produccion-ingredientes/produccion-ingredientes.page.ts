import { Component, OnInit, inject, input, signal, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  IonContent,
  IonTitle,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonText,
  AlertController,
} from '@ionic/angular';
import { environment } from '../../../../environments/environment';
import { ProductosService, ProductoIngrediente } from '../../../services/api/productos.service';

interface IngredienteCatalogo {
  id_ingrediente: number;
  nombre: string;
}

@Component({
  selector: 'app-produccion-ingredientes',
  templateUrl: './produccion-ingredientes.page.html',
  styleUrls: ['./produccion-ingredientes.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonTitle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonText,
  ],
})
export class ProductoIngredientesPage implements OnInit {
  private http = inject(HttpClient);
  private productosService = inject(ProductosService);
  private loc = inject(Location);
  private alertCtrl = inject(AlertController);

  id_producto = input.required<number>();

  nombreProducto = signal<string>('');
  receta = signal<ProductoIngrediente[]>([]);
  catalogoIngredientes = signal<IngredienteCatalogo[]>([]);

  ingredienteSeleccionadoId: number | null = null;
  cantidadNueva: number | null = null;
  nuevoIngredienteNombre = '';
  nuevaCantidadCrear: number | null = null;

  ingredientesDisponibles = computed(() => {
    const usados = new Set(this.receta().map((r) => r.id_ingrediente));
    return this.catalogoIngredientes().filter((ing) => !usados.has(ing.id_ingrediente));
  });

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    const id = Number(this.id_producto());
    try {
      const [producto, recetaActual, todosIngredientes] = await Promise.all([
        this.productosService.getById(id),
        this.productosService.getIngredientes(id),
        firstValueFrom(this.http.get<IngredienteCatalogo[]>(`${environment.apiUrl}/ingredientes`)),
      ]);

      this.nombreProducto.set(producto?.nombre ?? `Producto #${id}`);
      this.receta.set(recetaActual);
      this.catalogoIngredientes.set(todosIngredientes);
    } catch (err) {
      console.error('Error al cargar ingredientes del producto:', err);
    }
  }

  async guardarCantidad(ing: ProductoIngrediente) {
    const cant = Math.floor(Number(ing.cantidad));
    if (!cant || cant < 1) {
      await this.mostrarAviso('Error', 'La cantidad debe ser un número entero mayor o igual a 1.');
      return;
    }

    try {
      await firstValueFrom(
        this.http.put(`${environment.apiUrl}/productos/${this.id_producto()}/ingredientes/${ing.id_ingrediente}`, {
          cantidad: cant,
        }),
      );
      await this.mostrarAviso('Guardado', `Se actualizó "${ing.nombre}".`);
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo actualizar la cantidad.');
    }
  }

  async agregarExistente() {
    if (!this.ingredienteSeleccionadoId || !this.cantidadNueva || this.cantidadNueva < 1) return;

    try {
      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/productos/${this.id_producto()}/ingredientes`, {
          id_ingrediente: Number(this.ingredienteSeleccionadoId),
          cantidad: Math.floor(Number(this.cantidadNueva)),
        }),
      );
      this.ingredienteSeleccionadoId = null;
      this.cantidadNueva = null;
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo añadir el ingrediente.');
    }
  }

  async crearYAgregarNuevo() {
    const nombreLimpio = this.nuevoIngredienteNombre.trim();
    if (!nombreLimpio || !this.nuevaCantidadCrear || this.nuevaCantidadCrear < 1) return;

    try {
      const creado = await firstValueFrom(
        this.http.post<IngredienteCatalogo>(`${environment.apiUrl}/ingredientes`, {
          nombre: nombreLimpio,
        }),
      );

      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/productos/${this.id_producto()}/ingredientes`, {
          id_ingrediente: creado.id_ingrediente,
          cantidad: Math.floor(Number(this.nuevaCantidadCrear)),
        }),
      );

      this.nuevoIngredienteNombre = '';
      this.nuevaCantidadCrear = null;
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo crear y añadir el ingrediente.');
    }
  }

  async quitarIngrediente(ing: ProductoIngrediente) {
    const alert = await this.alertCtrl.create({
      header: 'Quitar ingrediente',
      message: `¿Quitar "${ing.nombre}" de la receta de ${this.nombreProducto()}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Quitar',
          role: 'destructive',
          handler: async () => {
            try {
              await firstValueFrom(
                this.http.delete(
                  `${environment.apiUrl}/productos/${this.id_producto()}/ingredientes/${ing.id_ingrediente}`,
                ),
              );
              await this.cargarDatos();
            } catch (err: any) {
              await this.mostrarAviso('Error', err?.error?.message || 'No se pudo quitar el ingrediente.');
            }
          },
        },
      ],
    });
    await alert.present();
  }

  private async mostrarAviso(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['Entendido'],
    });
    await alert.present();
  }

  volver() {
    this.loc.back();
  }
}
