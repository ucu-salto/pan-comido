import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type { Ingrediente, IngredienteInput } from '../../models/ingredientes.model';

import type { BaseApi } from './base-api';
import { environment } from '../../../environments/environment';

@Service()
export class IngredientesService implements BaseApi<Ingrediente> {
  private http = inject(HttpClient);
  // La API publica las rutas en /ingredientes (minúscula) sin importar si la carpeta
  // de la API se llama Ingredientes o ingredientes: lo fija autoPrefix en
  // api/src/routes/.../ingredientes-routes.ts. /Ingredientes devuelve 404.
  private url = `${environment.apiUrl}/ingredientes`;

  getAll(): Promise<Ingrediente[]> {
    return firstValueFrom(this.http.get<Ingrediente[]>(this.url));
  }

  getById(id: number): Promise<Ingrediente> {
    return firstValueFrom(this.http.get<Ingrediente>(`${this.url}/${id}`));
  }

  create(datos: IngredienteInput): Promise<Ingrediente> {
    return firstValueFrom(this.http.post<Ingrediente>(this.url, datos));
  }

  update(id: number, datos: IngredienteInput): Promise<Ingrediente> {
    return firstValueFrom(this.http.put<Ingrediente>(`${this.url}/${id}`, datos));
  }

  async delete(id: number): Promise<boolean> {
    await firstValueFrom(this.http.delete(`${this.url}/${id}`));
    return true;
  }
}
