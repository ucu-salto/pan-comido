export interface Produccion {
  id_produccion: number
  fecha: Date
  numero: number
  inicio: number
  fecha_inicio: Date | null
  fecha_fin: Date | null
  abierta: boolean
}

export interface ProduccionInput {
  fecha: string
  numero?: number
  inicio?: number
  fecha_inicio?: string | null
  fecha_fin?: string | null
}
