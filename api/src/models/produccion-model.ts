import { Type, type Static } from '@sinclair/typebox';

// 1. Esquema para validar lo que envía el cliente (POST / PUT)
export const ProduccionInputSchema = Type.Object({
  fecha: Type.String({ format: 'date' }), // o Type.String() si envías fecha y hora
  numero: Type.Optional(Type.Number()),
  inicio: Type.Optional(Type.Number()),
  fecha_inicio: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  fecha_fin: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  abierta: Type.Optional(Type.Boolean())
});

// 2. Esquema completo (para respuestas de la API / Swagger)
export const ProduccionSchema = Type.Object({
  id_produccion: Type.Number(),
  fecha: Type.String(),
  numero: Type.Number(),
  inicio: Type.Number(),
  fecha_inicio: Type.Union([Type.String(), Type.Null()]),
  fecha_fin: Type.Union([Type.String(), Type.Null()]),
  abierta: Type.Boolean()
});

// 3. Tipos TypeScript (se mantienen idénticos a tus interfaces anteriores)
export interface Produccion {
  id_produccion: number;
  fecha: Date;
  numero: number;
  inicio: number;
  fecha_inicio: Date | null;
  fecha_fin: Date | null;
  abierta: boolean;
}

export type ProduccionInput = Static<typeof ProduccionInputSchema>;
export const ProduccionParamsSchema = Type.Object({
  id_produccion: Type.Number()
});

export const ProduccionUpdateSchema = Type.Partial(ProduccionInputSchema);

