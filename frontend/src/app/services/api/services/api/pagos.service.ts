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

    getByPedido(id_pedido: string): Promise<Pago[]> {
    return firstValueFrom(this.http.get<Pago[]>(`${this.url}/${id_pedido}`));
    }

    create(id_pedido: string, pago: PagoInput): Promise<Pago> {
    return firstValueFrom(this.http.post<Pago>(`${this.url}/${id_pedido}`, pago));
    }
}