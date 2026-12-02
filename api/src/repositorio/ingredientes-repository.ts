<<<<<<< HEAD:api/src/repositorio/ingredientes-repository.ts
import type { Ingrediente, IngredienteInput } from '../model/ingredientes-models.ts'
=======
import type { Ingrediente } from '../models/ingredientes-models.ts'
>>>>>>> 7743089 (cambios de clase 2):api/src/repositories/ingredientes-repository.ts

const ingredientes: Ingrediente[] = [
  { id_ingrediente: 1, nombre: 'harina' },
  { id_ingrediente: 2, nombre: 'grasa' },
  { id_ingrediente: 3, nombre: 'azucar' },
  { id_ingrediente: 4, nombre: 'sal' },
  { id_ingrediente: 5, nombre: 'mejorador' },
  { id_ingrediente: 6, nombre: 'sesamo' }
]

export function getAll(): Ingrediente[] {
    return ingredientes
}

export function getById(id: number): Ingrediente | undefined {
    return ingredientes.find(ingrediente => ingrediente.id_ingrediente === id)
}

export function deleteById(id: number): boolean{
  const index = ingredientes.findIndex((i) => i.id_ingrediente === id)
  if (index === -1) return false
  ingredientes.splice(index, 1)
  return true
}

