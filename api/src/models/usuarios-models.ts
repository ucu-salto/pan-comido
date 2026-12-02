import type { RolUsuarios } from "./rolUsuarios.ts";

export type Usuarios = {
  id_usuario: number;
  username: string;
  nombre: string;
  email: string;
  rol: RolUsuarios;
  fecha_desactivado: Date | null;
  activo: boolean;
};

// a confirmar si esta correcto
