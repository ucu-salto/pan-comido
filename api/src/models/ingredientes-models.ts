import { Type, type Static } from "typebox";

export const IngredienteSchema = Type.Object({
  id_ingrediente: Type.Integer(),
  nombre: Type.String(),
});

export const IngredienteInputSchema = Type.Object({
  nombre: Type.String({ minLength: 1 }),
});

export const ParamsIngredienteSchema = Type.Object({
  id_ingrediente: Type.Integer(),
});

export type Ingrediente = Static<typeof IngredienteSchema>;
export type IngredienteInput = Static<typeof IngredienteInputSchema>;
export type ParamsIngrediente = Static<typeof ParamsIngredienteSchema>;
