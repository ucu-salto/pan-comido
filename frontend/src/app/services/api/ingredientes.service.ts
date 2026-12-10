import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Ingrediente, IngredienteInput } from '../../models/ingredientes.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';

@Service()
export class IngredientesService implements BaseApi<Ingrediente> {
  private http = inject(HttpClient);
  // La API publica las rutas en /ingredientes (minúscula) sin importar si la carpeta
  // de la API se llama Ingredientes o ingredientes: lo fija autoPrefix en
  // api/src/routes/.../ingredientes-routes.ts. /Ingredientes devuelve 404.
  private url = 'http://localhost:3000/ingredientes';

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
