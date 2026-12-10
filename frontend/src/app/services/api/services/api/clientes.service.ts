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
  ultimo_pedido: string | null;
  ultimo_pago: string | null;
}

export type ClienteCreateBody = {
  id_cliente: number;
  nombre: string;
  username: string;
  email: string;
  telefono: string;
  rol: 'CLIENTE';
  saldo: number;
};

export type ClienteUpdateBody = {
  nombre: string;
  username: string;
  email: string;
  telefono: string;
};

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private url = '/api/clientes';

  getAll(): Promise<Cliente[]> {
    return firstValueFrom(this.http.get<Cliente[]>(this.url));
  }

  getById(id: string | number): Promise<Cliente> {
    return firstValueFrom(this.http.get<Cliente>(`${this.url}/${id}`));
  }

  create(cliente: Cliente): Promise<Cliente> {
    const body: ClienteCreateBody = {
      id_cliente: 0,
      nombre: cliente.nombre,
      username: cliente.username,
      email: cliente.email,
      telefono: cliente.telefono,
      rol: 'CLIENTE',
      saldo: 0,
    };
    return firstValueFrom(this.http.post<Cliente>(this.url, body));
  }

  update(id: string | number, cliente: Cliente): Promise<Cliente> {
    const body: ClienteUpdateBody = {
      nombre: cliente.nombre,
      username: cliente.username,
      email: cliente.email,
      telefono: cliente.telefono,
    };
    return firstValueFrom(this.http.patch<Cliente>(`${this.url}/${id}`, body));
  }

  delete(id: string | number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${id}`));
  }
}