import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from '../services/api/auth.service';

// Agrega el header Authorization: Bearer <access token>
function conToken(req: HttpRequest<unknown>, token: string | null) {
  if (!token) {
    return req;
  }
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Las rutas de auth (login, refresh, logout) no pasan por acá,
  // así un 401 del refresh no vuelve a llamar al refresh (no hay loop)
  if (req.url.includes('/auth/')) {
    return next(req);
  }

  return next(conToken(req, authService.getToken())).pipe(
    catchError((error) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }

      // 401: intentamos renovar el access token UNA sola vez
      return from(authService.refresh()).pipe(
        catchError(() => {
          // Falló la renovación: cerramos sesión y vamos al login
          authService.logout().catch(() => {});
          router.navigate(['/login']);
          return throwError(() => error);
        }),
        // Renovó bien: reintentamos el pedido con el token nuevo
        switchMap(() => next(conToken(req, authService.getToken()))),
      );
    }),
  );
};
