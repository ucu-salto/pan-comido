export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  peso_masa_pronta: number;
  peso_unitario: number;
  precio_unitario: number;
  cantidad_por_lata: number;
  fecha_desactivado: Date | null;
  cantidad_salida: number;
  activo: boolean;
}

export interface ProductoInput {
  nombre: string;
  descripcion?: string | null;
  peso_masa_pronta: number;
  peso_unitario: number;
  precio_unitario: number;
  cantidad_por_lata: number;
}

// import { Type } from "typebox";

// export const ProductoInputSchema = Type.Object(
//   {
//     nombre: Type.String({ minLength: 1 }),
//     descripcion: Type.Optional(Type.Union([Type.String(), Type.Null()])),
//     peso_masa_pronta: Type.Number(),
//     peso_unitario: Type.Number(),
//     precio_unitario: Type.Number(),
//     cantidad_por_lata: Type.Integer(),
//   },
//   { additionalProperties: false },
// );

// export const ProductoSchema = Type.Object({
//   id_producto: Type.Integer(),
//   nombre: Type.String(),
//   descripcion: Type.Union([Type.String(), Type.Null()]),
//   peso_masa_pronta: Type.Number(),
//   peso_unitario: Type.Number(),
//   precio_unitario: Type.Number(),
//   cantidad_por_lata: Type.Integer(),
//   fecha_desactivado: Type.Union([
//     Type.String({ format: "date-time" }),
//     Type.Null(),
//   ]),
//   cantidad_salida: Type.Integer(),
//   activo: Type.Boolean(),
// });
