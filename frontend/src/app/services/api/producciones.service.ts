import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Produccion, ProduccionInput } from '../../models/produccion.model';
import { BaseApi } from './base-api';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProduccionesService implements BaseApi<Produccion> {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/producciones';

  getAll(filtro?: 'hoy' | 'pasadas' | 'futuras'): Promise<Produccion[]> {
    const url = filtro ? `${this.url}?filtro=${filtro}` : this.url;
    return firstValueFrom(this.http.get<Produccion[]>(url));
  }

  getById(id: number): Promise<Produccion> {
    return firstValueFrom(this.http.get<Produccion>(`${this.url}/${id}`));
  }

  create(datos: ProduccionInput): Promise<Produccion> {
    return firstValueFrom(this.http.post<Produccion>(this.url, datos));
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

    return firstValueFrom(
      this.http.put<Produccion>(`${this.url}/${prod.id_produccion}`, {
        fecha_inicio: inicioLocal,
      })
    );
  }

  getActuales(): Promise<Produccion[]> {
    return firstValueFrom(this.http.get<Produccion[]>(`${this.url}/actuales`));
  }

  cerrar(id_produccion: number): Promise<Produccion> {
    const ahora = new Date();
    const offset = ahora.getTimezoneOffset() * 60000;
    const finLocal = new Date(ahora.getTime() - offset).toISOString();

    return firstValueFrom(
      this.http.put<Produccion>(`${this.url}/${id_produccion}`, {
        fecha_fin: finLocal,
      })
    );
  }

  async getDisponiblesParaPedidos(): Promise<Produccion[]> {
    const todas = await this.getAll();
    return todas.filter((p) => !p.fecha_inicio && !p.fecha_fin);
  }

  getProductos(id_produccion: number): Promise<any[]> {
    return firstValueFrom(
      this.http.get<any[]>(`${this.url}/${id_produccion}/productos`)
    );
  }

  getIngredientes(id_produccion: number): Promise<any[]> {
    return firstValueFrom(
      this.http.get<any[]>(`${this.url}/${id_produccion}/ingredientes`)
    );
  }

  abortar(id_produccion: number): Promise<Produccion> {
    return firstValueFrom(
      this.http.put<Produccion>(`${this.url}/${id_produccion}`, {
        fecha_inicio: null,
      })
    );
  }

  // Control diario de productos marcados como horneados desde el Modo Monitor
  private getClaveHorneadosHoy(): string {
    const ahora = new Date();
    const hoyStr = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
    return `horneados_${hoyStr}`;
  }

  getProductosHorneadosHoy(): Set<string> {
    const raw = localStorage.getItem(this.getClaveHorneadosHoy());
    return new Set(raw ? JSON.parse(raw) : []);
  }

  marcarProductoHorneado(nombreProducto: string): void {
    const horneados = this.getProductosHorneadosHoy();
    horneados.add(nombreProducto);
    localStorage.setItem(
      this.getClaveHorneadosHoy(),
      JSON.stringify(Array.from(horneados))
    );
  }
}


