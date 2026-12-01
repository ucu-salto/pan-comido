import type { Usuarios } from "../models/usuarios-models.ts";

class UsuariosRepository {
  public getAll() {
    return [];
  }

  public getById(id_usuario: number) {
    return [];
  }
  
  public getByEmail(email: string) {
    return [];
  }

  public create(usuario: Usuarios) {
  }

  public desactivarUsuario(id_usuario: number) {
  }

  public activarUsuario(id_usuario: number) {
  }
}
// capaz haya que modificar que el metodo getbyid() y getbyemail(), sean arrays vacias
