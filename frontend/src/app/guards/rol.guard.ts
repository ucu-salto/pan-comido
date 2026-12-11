import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

import type { Usuario } from '../models/usuarios-models';
import { AuthService } from '../services/api/auth.service';

type Rol = Usuario['rol'];

// Igual que verificarRol de la API: deja entrar solo a los roles indicados.
// Se usa en las rutas, por ejemplo:
// canActivate: [verificarRol(['ADMIN'])]
export function verificarRol(roles: Rol[]): CanActivateFn {
  return (route) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const usuario = authService.getUsuario();

    // Sin sesión: al login
    if (!usuario) {
      return router.createUrlTree(['/login']);
    }

    // Sin permiso: Not Found
    if (!roles.includes(usuario.rol)) {
      return router.createUrlTree(['/not-found']);
    }

    // Un cliente solo puede ver sus propias rutas
    // (en la base, id_cliente es el mismo id_usuario)
    const id_cliente = route.paramMap.get('id_cliente');
    if (usuario.rol === 'CLIENTE' && id_cliente && Number(id_cliente) !== usuario.id_usuario) {
      return router.createUrlTree(['/not-found']);
    }

    return true;
  };
}
