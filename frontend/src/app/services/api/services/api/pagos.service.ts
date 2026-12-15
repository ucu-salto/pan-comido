import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type MetodoPago = 'EFECTIVO' | 'DEBITO' | 'CREDITO';

export interface Pago {
  id_pedido: number;
  numero_pago: number;
  importe: number;
  fecha: string;
  metodo_pago: MetodoPago;
  id_usuario: number | null;
}

export interface PagoInput {
  importe: number;
  metodo_pago: MetodoPago;
  id_usuario: number;
}

@Injectable({ providedIn: 'root' })
export class PagosService {
  private http = inject(HttpClient);
  private url = '/api/pagos';

  getByPedido(id_pedido: string | number): Promise<Pago[]> {
    return firstValueFrom(this.http.get<Pago[]>(`${this.url}/${id_pedido}`));
  }

  async getByNumero(id_pedido: string | number, numero_pago: number): Promise<Pago | undefined> {
    const pagos = await this.getByPedido(id_pedido);
    return pagos.find((p) => p.numero_pago === numero_pago);
  }

  create(id_pedido: string | number, pago: PagoInput): Promise<Pago> {
    return firstValueFrom(this.http.post<Pago>(`${this.url}/${id_pedido}`, pago));
  }

  createByCliente(id_cliente: string | number, pago: PagoInput): Promise<Pago[]> {
    return firstValueFrom(this.http.post<Pago[]>(`/api/clientes/${id_cliente}/pagos`, pago));
  }

  update(id_pedido: string | number, numero_pago: number, pago: PagoInput): Promise<Pago> {
    return firstValueFrom(this.http.put<Pago>(`${this.url}/${id_pedido}/${numero_pago}`, pago));
  }

  delete(id_pedido: string | number, numero_pago: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${id_pedido}/${numero_pago}`));
  }
}
