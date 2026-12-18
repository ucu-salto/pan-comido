export interface Usuario {
  id_usuario: number;
  nombre: string;
  username: string;
  email: string;
  rol: 'ADMIN' | 'PANADERO' | 'RECEPCION' | 'CLIENTE';
  fecha_desactivado: string | null;
  activo: boolean;
}

export interface UsuarioInput {
  nombre: string;
  username: string;
  email: string;
  rol: 'ADMIN' | 'PANADERO' | 'RECEPCION' | 'CLIENTE';
  // Solo al crear: la API la guarda aparte, en las credenciales
  password?: string;
}
