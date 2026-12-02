import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface Cliente {
  id: number;
  telefono: string;
  saldo: number;
  ultimoPedido: string | null;
  ultimoPago: string | null;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private url = 'https://localhost:4200/clientes';

  getAll(): Promise<Cliente[]> {
    return firstValueFrom(this.http.get<Cliente[]>(this.url));
  }
}
