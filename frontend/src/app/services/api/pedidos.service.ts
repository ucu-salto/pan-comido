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
  async delete(id: number): Promise<void> {
    const url = `${this.baseUrl}/${id}`;
    // La API devuelve 204 al eliminar o 200 al cancelar; el front solo necesita saber si tuvo éxito.
    await firstValueFrom(this.httpClient.delete<void>(url));
  }
  public async cambiarEstado(id_pedido: number, estado: string): Promise<Pedido> {
    return await firstValueFrom(this.httpClient.patch<Pedido>(`${this.baseUrl}/${id_pedido}/estado`, { estado }));
  }
  public async marcarProducto(
    id_produccion: number,
    id_pedido: number,
    id_producto: number,
    envasado: boolean,
  ): Promise<{ actualizado: boolean }> {
    return await firstValueFrom(
      this.httpClient.patch<{ actualizado: boolean }>(
        `${environment.apiUrl}/producciones/${id_produccion}/pedidos/${id_pedido}/productos`,
        { id_producto, envasado },
      ),
    );
  }
}
