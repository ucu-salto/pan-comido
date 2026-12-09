import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Produccion, ProduccionInput } from '../../models/produccion.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

@Service()
export class ProduccionesService implements BaseApi<Produccion>{
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/producciones';

  getAll(): Promise<Produccion[]> {
    return firstValueFrom (this.http.get<Produccion[]>(this.url));
  }

  getById(id: number): Promise<Produccion> {
    return firstValueFrom (this.http.get<Produccion>(`${this.url}/${id}`));
  }

  create(datos: ProduccionInput): Promise<Produccion> {
    return firstValueFrom (this.http.post<Produccion>(this.url, datos));
  }

  update(id: number, datos: Partial<ProduccionInput>): Promise<Produccion> {
    return firstValueFrom(this.http.put<Produccion>(`${this.url}/${id}`, datos));
  }

  delete(id: number): Promise<boolean> {
    return firstValueFrom(this.http.delete<boolean>(`${this.url}/${id}`));
  }
}

