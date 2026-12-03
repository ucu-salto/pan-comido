import Type, { type Static } from "typebox";

// 1. Esquema para validar lo que envía el cliente (POST / PUT)
export const ProduccionInputSchema = Type.Object({
  fecha: Type.String({ format: "date" }),
  numero: Type.Optional(Type.Integer({ minimum: 1 })),
  inicio: Type.Optional(Type.Integer({ minimum: 1 })),
  fecha_inicio: Type.Optional(
    Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  ),
  fecha_fin: Type.Optional(
    Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  ),
});

// 2. Esquema completo (para respuestas de la API / Swagger)
export const ProduccionSchema = Type.Object({
  id_produccion: Type.Integer(),
  fecha: Type.String(),
  numero: Type.Integer(),
  inicio: Type.Integer(),
  fecha_inicio: Type.Union([
    Type.String({ format: "date-time" }),
    Type.Null(),
  ]),
  fecha_fin: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  abierta: Type.Boolean(),
});

export type Produccion = Static<typeof ProduccionSchema>;

export type ProduccionInput = Static<typeof ProduccionInputSchema>;

export const ProduccionParamsSchema = Type.Object({
  id_produccion: Type.Integer(),
});

export type ProduccionParams = Static<typeof ProduccionParamsSchema>;

export const ProduccionUpdateSchema = Type.Partial(ProduccionInputSchema);

export type ProduccionUpdate = Static<typeof ProduccionUpdateSchema>;
