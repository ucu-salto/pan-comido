export interface Producto {
  id_producto: number
  nombre: string
  descripcion: string | null
  peso_masa_pronta: number
  peso_unitario: number
  precio_unitario: number
  cantidad_por_lata: number
  fecha_desactivado: Date | null
  cantidad_salida: number
  activo: boolean
}

export interface ProductoInput {
  nombre: string
  descripcion?: string | null
  peso_masa_pronta: number
  peso_unitario: number
  precio_unitario: number
  cantidad_por_lata: number
}
