import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface LoginInput {
  username: string;
  password: string;
}

// La API devuelve solo el access token.
// El refresh token viaja en una cookie httpOnly que maneja el navegador.
export interface TokenResponse {
  token: string;
}

@Service()
export class AuthService {
  private httpClient = inject(HttpClient);
  // Pasa por el proxy /api, que es la ruta de la cookie del refresh token
  private baseUrl = '/api/auth';

  public async login(credenciales: LoginInput) {
    const respuesta = await firstValueFrom(
      this.httpClient.post<TokenResponse>(`${this.baseUrl}/login/username`, credenciales, { withCredentials: true }),
    );
    localStorage.setItem('access_token', respuesta.token);
    localStorage.setItem('username', credenciales.username);
  }

  public async logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
    // La cookie con el refresh token la manda el navegador
    await firstValueFrom(this.httpClient.post<void>(`${this.baseUrl}/logout`, {}, { withCredentials: true }));
  }
}
