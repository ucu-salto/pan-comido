import { inject, Service } from '@angular/core';
import { BaseApi } from './base-api';
import { HttpClient } from '@angular/common/http';
import { Usuario, UsuarioInput } from '../../models/usuarios-models';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

@Service()
export class UsuariosService implements BaseApi<Usuario> {
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl + '/usuarios';

  async getAll(): Promise<Usuario[]> {
    const url = `${this.baseUrl}`;
    return firstValueFrom(this.httpClient.get<Usuario[]>(url));
  }

  async getById(id: number): Promise<Usuario | null> {
    const url = `${this.baseUrl}/${id}`;
    return firstValueFrom(this.httpClient.get<Usuario>(url));
  }

  async create(entity: UsuarioInput): Promise<Usuario> {
    const url = `${this.baseUrl}`;
    return firstValueFrom(this.httpClient.post<Usuario>(url, entity));
  }

  async update(id: number, entity: Partial<Usuario>): Promise<Usuario | null> {
    const url = `${this.baseUrl}/${id}`;
    return firstValueFrom(this.httpClient.put<Usuario>(url, entity));
  }

  async delete(id: number): Promise<boolean> {
    const url = `${this.baseUrl}/${id}`;
    await firstValueFrom(this.httpClient.delete(url));
    return true;
  }

  async updateStatus(id: number, activo: boolean): Promise<boolean> {
    const url = `${this.baseUrl}/${id}`;
    await firstValueFrom(this.httpClient.patch(url, { activo }));
    return true;
  }

  async restablecerPassword(id: number, password: string): Promise<void> {
    const url = `${this.baseUrl}/${id}/password`;
    await firstValueFrom(this.httpClient.put<void>(url, { password }));
  }

  async revocarSesiones(id: number): Promise<void> {
    const url = `${this.baseUrl}/${id}/sesiones`;
    await firstValueFrom(this.httpClient.delete<void>(url));
  }
}
