import { Component, OnInit, inject, input, signal } from '@angular/core';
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
  IonCardSubtitle,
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
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

interface IngredienteCatalogo {
  id_ingrediente: number;
  nombre: string;
}

interface ProductoConReceta {
  id_producto: number;
  nombre: string;
  cantidad_pedida: number;
  ingredientes: ProductoIngrediente[];
  // Campos auxiliares en UI por producto
  ingredienteSeleccionadoId?: number | null;
  cantidadNueva?: number | null;
  nuevoIngredienteNombre?: string;
  nuevaCantidadCrear?: number | null;
}

@Component({
  selector: 'app-produccion-ingredientes',
  templateUrl: './produccion-ingredientes.page.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonTitle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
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
  private produccionPedidosService = inject(ProduccionPedidosService);
  private loc = inject(Location);
  private alertCtrl = inject(AlertController);

  id_produccion = input.required<number>();

  productosRecetas = signal<ProductoConReceta[]>([]);
  catalogoIngredientes = signal<IngredienteCatalogo[]>([]);

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    const idProd = Number(this.id_produccion());
    try {
      const [productosDeProduccion, todosIngredientes] = await Promise.all([
        this.produccionPedidosService.getProduccionProductos(idProd),
        firstValueFrom(this.http.get<IngredienteCatalogo[]>(`${environment.apiUrl}/ingredientes`)),
      ]);

      this.catalogoIngredientes.set(todosIngredientes);

      const listaConRecetas: ProductoConReceta[] = await Promise.all(
        productosDeProduccion.map(async (prod: any) => {
          const ingredientes = await this.productosService.getIngredientes(prod.id_producto);
          return {
            id_producto: prod.id_producto,
            nombre: prod.nombre ?? prod.nombre_producto ?? `Producto #${prod.id_producto}`,
            cantidad_pedida: Number(prod.cantidad ?? 0),
            ingredientes,
            ingredienteSeleccionadoId: null,
            cantidadNueva: null,
            nuevoIngredienteNombre: '',
            nuevaCantidadCrear: null,
          };
        }),
      );

      this.productosRecetas.set(listaConRecetas);
    } catch (err) {
      console.error('Error al cargar ingredientes de la producción:', err);
    }
  }

  ingredientesDisponibles(prod: ProductoConReceta): IngredienteCatalogo[] {
    const yaUsados = new Set(prod.ingredientes.map((i) => i.id_ingrediente));
    return this.catalogoIngredientes().filter((ing) => !yaUsados.has(ing.id_ingrediente));
  }

  async guardarCantidad(prod: ProductoConReceta, ing: ProductoIngrediente) {
    const cant = Math.floor(Number(ing.cantidad));
    if (!cant || cant < 1) {
      await this.mostrarAviso('Error', 'La cantidad debe ser un número entero mayor o igual a 1.');
      return;
    }

    try {
      await firstValueFrom(
        this.http.put(`${environment.apiUrl}/productos/${prod.id_producto}/ingredientes/${ing.id_ingrediente}`, {
          cantidad: cant,
        }),
      );
      await this.mostrarAviso('Guardado', `Se actualizó la cantidad de "${ing.nombre}" en ${prod.nombre}.`);
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo actualizar la cantidad.');
    }
  }

  async agregarExistente(prod: ProductoConReceta) {
    if (!prod.ingredienteSeleccionadoId || !prod.cantidadNueva || prod.cantidadNueva < 1) return;

    try {
      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/productos/${prod.id_producto}/ingredientes`, {
          id_ingrediente: Number(prod.ingredienteSeleccionadoId),
          cantidad: Math.floor(Number(prod.cantidadNueva)),
        }),
      );
      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo añadir el ingrediente.');
    }
  }

  async crearYAgregarNuevo(prod: ProductoConReceta) {
    const nombreLimpio = (prod.nuevoIngredienteNombre || '').trim();
    if (!nombreLimpio || !prod.nuevaCantidadCrear || prod.nuevaCantidadCrear < 1) return;

    try {
      const creado = await firstValueFrom(
        this.http.post<IngredienteCatalogo>(`${environment.apiUrl}/ingredientes`, {
          nombre: nombreLimpio,
        }),
      );

      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/productos/${prod.id_producto}/ingredientes`, {
          id_ingrediente: creado.id_ingrediente,
          cantidad: Math.floor(Number(prod.nuevaCantidadCrear)),
        }),
      );

      await this.cargarDatos();
    } catch (err: any) {
      await this.mostrarAviso('Error', err?.error?.message || 'No se pudo crear y añadir el ingrediente.');
    }
  }

  async quitarIngrediente(prod: ProductoConReceta, ing: ProductoIngrediente) {
    const alert = await this.alertCtrl.create({
      header: 'Quitar ingrediente',
      message: `¿Quitar "${ing.nombre}" de la receta de ${prod.nombre}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Quitar',
          role: 'destructive',
          handler: async () => {
            try {
              await firstValueFrom(
                this.http.delete(
                  `${environment.apiUrl}/productos/${prod.id_producto}/ingredientes/${ing.id_ingrediente}`,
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
