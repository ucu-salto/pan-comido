import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Ingrediente, IngredienteInput } from '../../models/ingredientes.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';

@Service()
export class IngredientesService implements BaseApi<Ingrediente> {
  private http = inject(HttpClient);
  // La API publica las rutas en /ingredientes (minúscula): así lo arma la carpeta
  // api/src/routes/ingredientes. app.ts ya no registra /Ingredientes, así que con
  // mayúscula todas las llamadas devuelven 404.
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
