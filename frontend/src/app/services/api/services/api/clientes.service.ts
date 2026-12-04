import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface Cliente {
  id_cliente: number;
  nombre: string;
  username: string;
  email: string;
  telefono: string;
  saldo: number;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private url = '/api/clientes';

  getAll(): Promise<Cliente[]> {
    return firstValueFrom(this.http.get<Cliente[]>(this.url));
  }
  getById(id: string): Promise<Cliente> {
  return firstValueFrom(this.http.get<Cliente>(`${this.url}/${id}`));
}
}
