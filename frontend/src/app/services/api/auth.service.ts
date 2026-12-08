import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface LoginInput {
  username: string;
  password: string;
}

export interface TokensResponse {
  access_token: string;
  refresh_token: string;
}

@Service()
export class AuthService {
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl + '/auth';

  public async login(credenciales: LoginInput) {
    const tokens = await firstValueFrom(this.httpClient.post<TokensResponse>(`${this.baseUrl}/login`, credenciales));
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
  }

  public async logout() {
    const refresh_token = localStorage.getItem('refresh_token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');

    if (refresh_token) {
      await firstValueFrom(this.httpClient.post<void>(`${this.baseUrl}/logout`, { refresh_token }));
    }
  }
}
