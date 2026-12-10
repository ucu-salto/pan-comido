import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

import type { Usuario } from '../models/usuarios-models';
import { AuthService } from '../services/api/auth.service';

type Rol = Usuario['rol'];

// Igual que verificarRol de la API: deja entrar solo a los roles indicados.
// Se usa en las rutas, por ejemplo:
// canActivate: [verificarRol(['ADMIN'])]
export function verificarRol(roles: Rol[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const usuario = authService.getUsuario();

    // Sin sesión: al login
    if (!usuario) {
      return router.createUrlTree(['/login']);
    }

    if (roles.includes(usuario.rol)) {
      return true;
    }

    // Sin permiso: a su pantalla de inicio
    // (en la base, id_cliente es el mismo id_usuario)
    if (usuario.rol === 'CLIENTE') {
      return router.createUrlTree(['/clientes', usuario.id_usuario, 'pedidos']);
    }
    return router.createUrlTree(['/home']);
  };
}
