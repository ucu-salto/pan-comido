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

@Service()
export class ProductosService {
  private baseUrl = environment.apiUrl + '/productos';
  private httpClient = inject(HttpClient);

  public async getAll() {
    return await firstValueFrom(this.httpClient.get<Producto[]>(this.baseUrl));
  }
}