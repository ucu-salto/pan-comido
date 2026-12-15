import { Type } from "typebox";
import type { Pedido } from "./pedido-model.ts";

export const MetodoPago = Type.Union([
  Type.Literal("EFECTIVO"),
  Type.Literal("DEBITO"),
  Type.Literal("CREDITO"),
]);

export const Pago = Type.Object({
  id_pedido: Type.Integer(),
  numero_pago: Type.Integer(),
  importe: Type.Number(),
  fecha: Type.String({ format: "date-time" }),
  metodo_pago: MetodoPago,
  id_usuario: Type.Union([Type.Integer(), Type.Null()]),
});

export const PagoInput = Type.Object({
  importe: Type.Number({ minimum: 0.01 }),
  metodo_pago: MetodoPago,
  id_usuario: Type.Integer({ minimum: 1 }),
});

export const PagoUpdate = Type.Partial(PagoInput);

export type PagoInput = Type.Static<typeof PagoInput>;
export type PagoUpdate = Type.Static<typeof PagoUpdate>;
export type Pago = Type.Static<typeof Pago> &
  Pick<Pedido, "id_pedido">;