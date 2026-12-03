import { Type } from "typebox";

export const Cliente = Type.Object({
  id_cliente: Type.Integer(),
  telefono: Type.String(),
  saldo: Type.Number(),
  ultimoPedido: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
  ultimoPago: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
});

export const ClienteInput = Type.Object({
  id_cliente: Type.Integer(),
  telefono: Type.String(),
  saldo: Type.Number(),
});


export type Cliente = Type.Static<typeof Cliente>;
export type ClienteInput = Type.Static<typeof ClienteInput>;

