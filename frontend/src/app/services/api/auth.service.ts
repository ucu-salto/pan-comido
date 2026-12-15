import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type { Usuario } from '../../models/usuarios-models';

export interface LoginInput {
  // Puede ser el nombre de usuario o el teléfono del cliente
  username: string;
  password: string;
}

// Datos para cambiar la propia contraseña (PUT /auth/password)
export interface CambiarPasswordInput {
  password_actual: string;
  password_nueva: string;
  password_repetida: string;
}

// La API devuelve solo el access token.
// El refresh token viaja en una cookie httpOnly que maneja el navegador.
export interface TokenResponse {
  token: string;
}

// Lo que viaja adentro del access token (lo arma la API al hacer login)
export interface UsuarioToken {
  id_usuario: number;
  username: string;
  rol: Usuario['rol'];
}

@Service()
export class AuthService {
  private httpClient = inject(HttpClient);
  // Pasa por el proxy /api, que es la ruta de la cookie del refresh token
  private baseUrl = '/api/auth';

  private token = signal<string | null>(null);

  // Si hay un refresh en curso, los demás pedidos esperan este mismo
  // (si no, el segundo refresh usaría una cookie que ya se borró)
  private refrescando: Promise<void> | null = null;

  constructor() {
    const token = localStorage.getItem('access_token');
    if (!!token) this.token.set(token);
  }

  public getToken() {
    return this.token();
  }

  public readonly usuario = computed<UsuarioToken | null>(() => {
    const token = this.token();
    if (!token) {
      return null;
    }
    try {
      // El token es header.payload.firma; el payload está en base64url
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)) as UsuarioToken;
    } catch {
      return null;
    }
  });

  public async login(credenciales: LoginInput) {
    const usuario = credenciales.username.trim();
    const { password } = credenciales;

    // Si solo tiene números (puede incluir +, espacios o guiones) es un teléfono
    const esTelefono = /^\+?[\d\s-]{6,}$/.test(usuario);
    const ruta = esTelefono ? 'login/telefono' : 'login/username';
    const datos = esTelefono ? { telefono: usuario, password } : { username: usuario, password };

    const respuesta = await firstValueFrom(
      this.httpClient.post<TokenResponse>(`${this.baseUrl}/${ruta}`, datos, { withCredentials: true }),
    );
    this.token.set(respuesta.token);
    localStorage.setItem('access_token', respuesta.token);
    localStorage.setItem('username', usuario);
  }

  // El usuario cambia su propia contraseña.
  // Las rutas /auth/ no pasan por el interceptor, así que mandamos el token acá.
  // La API borra sus refresh tokens: después hay que volver a iniciar sesión.
  public async cambiarPassword(datos: CambiarPasswordInput) {
    const headers = { Authorization: `Bearer ${this.token()}` };
    await firstValueFrom(this.httpClient.put<void>(`${this.baseUrl}/password`, datos, { headers }));
  }

  public refresh() {
    if (!this.refrescando) {
      this.refrescando = this.pedirTokenNuevo().finally(() => (this.refrescando = null));
    }
    return this.refrescando;
  }

  private async pedirTokenNuevo() {
    // El navegador manda la cookie refreshToken
    const respuesta = await firstValueFrom(
      this.httpClient.post<TokenResponse>(`${this.baseUrl}/refresh`, {}, { withCredentials: true }),
    );
    localStorage.setItem('access_token', respuesta.token);
    this.token.set(respuesta.token);
  }

  public async logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('username');
    this.token.set(null);
    // La cookie con el refresh token la manda el navegador
    await firstValueFrom(this.httpClient.post<void>(`${this.baseUrl}/logout`, {}, { withCredentials: true }));
  }
}
