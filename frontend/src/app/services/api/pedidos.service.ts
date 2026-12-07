import { inject, Service } from '@angular/core';
import { BaseApi } from './base-api';
import { Pedido } from '../../models/pedidos-models';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Service()
export class PedidosService implements BaseApi<Pedido> {
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl + '/pedidos';

  async getAll(): Promise<Pedido[]> {
    const url = `${this.baseUrl}`;
    return firstValueFrom(this.httpClient.get<Pedido[]>(url));
  }
  async getById(id: number): Promise<Pedido | null> {
    const url = `${this.baseUrl}/${id}`;
    return firstValueFrom(this.httpClient.get<Pedido>(url));
  }
  async create(entity: Pedido): Promise<Pedido> {
    const url = `${this.baseUrl}`;
    return firstValueFrom(this.httpClient.post<Pedido>(url, entity));
  }
  async update(id: number, entity: Partial<Pedido>): Promise<Pedido | null> {
    const url = `${this.baseUrl}/${id}`;
    return firstValueFrom(this.httpClient.put<Pedido>(url, entity));
  }
  async delete(id: number): Promise<boolean> {
    const url = `${this.baseUrl}/${id}`;
    await firstValueFrom(this.httpClient.delete(url));
    return true;
  }
}
