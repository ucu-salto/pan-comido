import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  peso_masa_pronta: number;
  peso_unitario: number;
  precio_unitario: number;
  cantidad_por_lata: number;
  fecha_desactivado: string | null;
  cantidad_salida: number;
  activo: boolean;
}

// Ingrediente de la receta de un producto. La cantidad es en gramos, por kg de harina
export interface ProductoIngrediente {
  id_producto: number;
  id_ingrediente: number;
  nombre: string;
  cantidad: number;
}

export type ProductoInput = Pick<
  Producto,
  'nombre' | 'descripcion' | 'peso_masa_pronta' | 'peso_unitario' | 'precio_unitario' | 'cantidad_por_lata'
>;

@Service()
export class ProductosService {
  private baseUrl = environment.apiUrl + '/productos';
  private httpClient = inject(HttpClient);

  public async getAll() {
    return await firstValueFrom(this.httpClient.get<Producto[]>(this.baseUrl));
  }

  public async getById(id_producto: number) {
    return await firstValueFrom(this.httpClient.get<Producto>(`${this.baseUrl}/${id_producto}`));
  }

  public async getIngredientes(id_producto: number) {
    return await firstValueFrom(
      this.httpClient.get<ProductoIngrediente[]>(`${this.baseUrl}/${id_producto}/ingredientes`),
    );
  }

  public async create(producto: ProductoInput) {
    return await firstValueFrom(this.httpClient.post<Producto>(this.baseUrl, producto));
  }

  public async update(id_producto: number, producto: ProductoInput) {
    return await firstValueFrom(this.httpClient.put<Producto>(`${this.baseUrl}/${id_producto}`, producto));
  }

  public async delete(id_producto: number) {
    await firstValueFrom(this.httpClient.delete<void>(`${this.baseUrl}/${id_producto}`));
  }
}
