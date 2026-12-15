import { Type, type Static } from "typebox";

export const IngredienteSchema = Type.Object({
  id_ingrediente: Type.Integer(),
  nombre: Type.String(),
});

export const IngredienteInputSchema = Type.Object({
  // al menos un caracter que no sea espacio
  nombre: Type.String({ minLength: 1, pattern: "\\S" }),
});

export const ParamsIngredienteSchema = Type.Object({
  // id_ingrediente es int4 en la base: fuera de este rango PostgreSQL da error 500
  id_ingrediente: Type.Integer({ minimum: 1, maximum: 2147483647 }),
});

export type Ingrediente = Static<typeof IngredienteSchema>;
export type IngredienteInput = Static<typeof IngredienteInputSchema>;
export type ParamsIngrediente = Static<typeof ParamsIngredienteSchema>;
