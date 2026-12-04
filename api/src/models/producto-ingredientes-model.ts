import Type, { type Static } from "typebox";

export const ProductoIngredienteSchema = Type.Object({
  id_producto: Type.Integer(),
  id_ingrediente: Type.Integer(),
  cantidad: Type.Integer({ minimum: 1 }),
});

export const ProductoIngredienteDetalleSchema = Type.Object({
  id_producto: Type.Integer(),
  id_ingrediente: Type.Integer(),
  nombre: Type.String(),
  cantidad: Type.Integer({ minimum: 1 }),
});

export const ProductoIngredienteInputSchema = Type.Object({
  id_ingrediente: Type.Integer({ minimum: 1 }),
  cantidad: Type.Integer({ minimum: 1 }),
});

export const ProductoIngredienteUpdateSchema = Type.Object({
  cantidad: Type.Integer({ minimum: 1 }),
});

export const ProductoIdParamsSchema = Type.Object({
  id_producto: Type.Integer({ minimum: 1 }),
});

export const ProductoIngredienteParamsSchema = Type.Object({
  id_producto: Type.Integer({ minimum: 1 }),
  id_ingrediente: Type.Integer({ minimum: 1 }),
});

export type ProductoIngrediente = Static<typeof ProductoIngredienteSchema>;
export type ProductoIngredienteDetalle = Static<
  typeof ProductoIngredienteDetalleSchema
>;
export type ProductoIngredienteInput = Static<
  typeof ProductoIngredienteInputSchema
>;
export type ProductoIngredienteUpdate = Static<
  typeof ProductoIngredienteUpdateSchema
>;
export type ProductoIdParams = Static<typeof ProductoIdParamsSchema>;
export type ProductoIngredienteParams = Static<
  typeof ProductoIngredienteParamsSchema
>;
