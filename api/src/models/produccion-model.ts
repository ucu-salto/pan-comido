import Type, { type Static } from "typebox";

export const ProduccionInputSchema = Type.Object({
  fecha: Type.String({ format: "date" }),
  inicio: Type.Optional(Type.Integer({ minimum: 1 })),
  fecha_inicio: Type.Optional(
    Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  ),
  fecha_fin: Type.Optional(
    Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  ),
});

export const ProduccionSchema = Type.Object({
  id_produccion: Type.Integer(),
  fecha: Type.String(),
  numero: Type.Integer(),
  inicio: Type.Integer(),
  fecha_inicio: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  fecha_fin: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  abierta: Type.Boolean(),
  elaborado: Type.Boolean(),
});

export const ProduccionProductoSchema = Type.Object({
  id_producto: Type.Integer(),
  nombre: Type.String(),
  cantidad: Type.Integer(),
  elaborado: Type.Boolean(),
});

export const ProduccionIngredienteSchema = Type.Object({
  id_ingrediente: Type.Integer(),
  nombre: Type.String(),
  cantidad: Type.Integer(),
});

export type Produccion = Static<typeof ProduccionSchema>;

export type ProduccionProducto = Static<typeof ProduccionProductoSchema>;

export type ProduccionIngrediente = Static<typeof ProduccionIngredienteSchema>;

export type ProduccionInput = Static<typeof ProduccionInputSchema>;

export const ProduccionFiltroSchema = Type.Union([
  Type.Literal("hoy"),
  Type.Literal("pasadas"),
  Type.Literal("futuras"),
]);

export const ProduccionQuerySchema = Type.Object({
  filtro: Type.Optional(ProduccionFiltroSchema),
});

export type ProduccionFiltro = Static<typeof ProduccionFiltroSchema>;

export const ProduccionParamsSchema = Type.Object({
  id_produccion: Type.Integer(),
});

export type ProduccionParams = Static<typeof ProduccionParamsSchema>;

export const ProduccionUpdateSchema = Type.Partial(ProduccionInputSchema);

export type ProduccionUpdate = Static<typeof ProduccionUpdateSchema>;
