import { inject, Service } from '@angular/core';
import type { Pedido, PedidoInput } from '../../models/pedidos-models';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Service()
export class PedidosService {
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
  async getByIdProduccion(id_produccion: number, id_pedido: number): Promise<Pedido | null> {
    const url = `${environment.apiUrl}/producciones/${id_produccion}/pedidos/${id_pedido}`;
    return firstValueFrom(this.httpClient.get<Pedido>(url));
  }
  async getByIdCliente(id_cliente: number): Promise<Pedido[]> {
    const url = `${environment.apiUrl}/clientes/${id_cliente}/pedidos`;
    return firstValueFrom(this.httpClient.get<Pedido[]>(url));
  }
  async create(entity: PedidoInput): Promise<Pedido> {
    const url = `${this.baseUrl}`;
    return firstValueFrom(this.httpClient.post<Pedido>(url, entity));
  }
  async update(id: number, entity: PedidoInput): Promise<Pedido | null> {
    const url = `${this.baseUrl}/${id}`;
    return firstValueFrom(this.httpClient.put<Pedido>(url, entity));
  }
  async delete(id: number): Promise<boolean> {
    const url = `${this.baseUrl}/${id}`;
    await firstValueFrom(this.httpClient.delete(url));
    return true;
  }
  async cambiarEstado(id: number, estado: Pedido['estado']): Promise<Pedido> {
    const url = `${this.baseUrl}/${id}/estado`;
    return firstValueFrom(this.httpClient.patch<Pedido>(url, { estado }));
  }
  public async marcarProducto(
    id_produccion: number,
    id_pedido: number,
    id_producto: number,
    pronto: boolean,
  ): Promise<{ actualizado: boolean }> {
    return await firstValueFrom(
      this.httpClient.patch<{ actualizado: boolean }>(
        `${environment.apiUrl}/producciones/${id_produccion}/pedidos/${id_pedido}/productos`,
        { id_producto, pronto },
      ),
    );
  }
}
