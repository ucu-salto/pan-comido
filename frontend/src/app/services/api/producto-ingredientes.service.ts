import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ProductoIngredienteDetalle {
  id_producto: number;
  id_ingrediente: number;
  nombre: string;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class ProductoIngredientesService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/productos';

  getByProducto(id_producto: number): Promise<ProductoIngredienteDetalle[]> {
    return firstValueFrom(
      this.http.get<ProductoIngredienteDetalle[]>(`${this.url}/${id_producto}/ingredientes`),
    );
  }

  create(id_producto: number, id_ingrediente: number, cantidad: number): Promise<any> {
    return firstValueFrom(
      this.http.post(`${this.url}/${id_producto}/ingredientes`, {
        id_ingrediente,
        cantidad,
      }),
    );
  }

  update(id_producto: number, id_ingrediente: number, cantidad: number): Promise<any> {
    return firstValueFrom(
      this.http.put(`${this.url}/${id_producto}/ingredientes/${id_ingrediente}`, {
        cantidad,
      }),
    );
  }

  delete(id_producto: number, id_ingrediente: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.url}/${id_producto}/ingredientes/${id_ingrediente}`),
    );
  }
}
