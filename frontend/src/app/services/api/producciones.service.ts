import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Produccion, ProduccionInput } from '../../models/produccion.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { body } from 'ionicons/icons';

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

      iniciar(prod: Produccion): Promise<Produccion> {
    const ahora = new Date();
    
    const fechaBase = new Date(prod.fecha).toISOString().split('T')[0];
    
    
    const inicio = new Date(`${fechaBase}T00:00:00`);
    inicio.setHours(ahora.getHours(), ahora.getMinutes(), ahora.getSeconds());

    const offset = inicio.getTimezoneOffset() * 60000;
    const inicioLocal = new Date(inicio.getTime() - offset).toISOString();
    const finLocal = new Date(inicio.getTime() - offset + 3 * 60 * 60 * 1000).toISOString();

    const body = {
      fecha_inicio: inicioLocal,
      fecha_fin: finLocal
    };
    return firstValueFrom(this.http.put<Produccion>(`${this.url}/${prod.id_produccion}`, body));
  }

}
