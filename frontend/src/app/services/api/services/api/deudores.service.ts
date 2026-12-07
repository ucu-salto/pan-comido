import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface PedidoDeuda {
    id_pedido: number;
    id_cliente: number;
    importe: number;
    saldo: number;
    fecha_entrega: string;
    fecha_entregado: string | null;
}

@Injectable({ providedIn: 'root' })
export class DeudoresService {
    private http = inject(HttpClient);
    private url = '/api/pedidos';

    async getDeudores(): Promise<PedidoDeuda[]> {
    const pedidos = await firstValueFrom(this.http.get<PedidoDeuda[]>(this.url));
    return pedidos.filter((p) => p.saldo > 0);
    }
}