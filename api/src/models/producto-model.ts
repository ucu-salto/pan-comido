import Type, { type Static } from "typebox";

export const Producto = Type.Object({
  id_producto: Type.Integer(),
  nombre: Type.String(),
  descripcion: Type.Union([Type.String(), Type.Null()]),
  peso_masa_pronta: Type.Number(),
  peso_unitario: Type.Integer(),
  precio_unitario: Type.Number(),
  cantidad_por_lata: Type.Integer(),
  fecha_desactivado: Type.Union([
    Type.String({ format: "date-time" }),
    Type.Null(),
  ]),
  cantidad_salida: Type.Number(),
  activo: Type.Boolean(),
});

export type Producto = Static<typeof Producto>;

export const ProductoInput = Type.Object({
  nombre: Type.String(),
  descripcion: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  peso_masa_pronta: Type.Number(),
  peso_unitario: Type.Integer(),
  precio_unitario: Type.Number(),
  cantidad_por_lata: Type.Integer(),
});

export type ProductoInput = Static<typeof ProductoInput>;
