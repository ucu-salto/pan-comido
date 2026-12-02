import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Produccion, ProduccionInput } from '../models/produccion.model';

@Injectable({ providedIn: 'root' })
export class ProduccionesService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/producciones';

  getAll(): Observable<Produccion[]> {
    return this.http.get<Produccion[]>(this.url);
  }

  getById(id: number): Observable<Produccion> {
    return this.http.get<Produccion>(`${this.url}/${id}`);
  }

  create(datos: ProduccionInput): Observable<Produccion> {
    return this.http.post<Produccion>(this.url, datos);
  }

  update(id: number, datos: Partial<ProduccionInput>): Observable<Produccion> {
    return this.http.put<Produccion>(`${this.url}/${id}`, datos);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

