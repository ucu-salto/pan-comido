//Que es esto?
// Un helper (función o módulo de ayuda) es una función
// o conjunto de funciones reutilizables que resuelven tareas puntuales
// y repetitivas para evitar duplicar código en tu proyecto.

import { randomBytes } from "node:crypto";
import type { TestContext } from "./helper.ts";
import type { Usuario, UsuarioInput } from "../src/models/usuarios-models.ts";
import { usuariosRepository } from "../src/repositories/usuarios-repo.ts";

export const ID_INEXISTENTE = 999999999;

export function datosAleatorios(): UsuarioInput {
  const aleatorio: string = randomBytes(10).toString("hex");
  return {
    username: aleatorio,
    nombre: "Nombre " + aleatorio,
    email: aleatorio + "@test.com",
    rol: "CLIENTE",
  };
}

export function borrarAlFinal(t: TestContext, id_usuario: number) {
  t.after(async () => {
    await usuariosRepository.delete(id_usuario);
  });
}

export async function crearUsuarioDePrueba(t: TestContext): Promise<Usuario> {
  const usuario = await usuariosRepository.create(datosAleatorios());
  borrarAlFinal(t, usuario.id_usuario);
  return usuario;
}
