import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Ingrediente, IngredienteInput } from '../../models/ingredientes.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';

@Service()
export class IngredientesService implements BaseApi<Ingrediente> {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/Ingredientes'; 
  // no se que paso aca, esto ya lo habia arreglado en un merge pero lo volviste para atras
  // en la api colocaste con mayuscula Ingredientes, si consultas en la url con minuscula
  // nunca va a encontrar elementos, lo arreglo pero no lo pongas con minuscula denuevo plz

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
