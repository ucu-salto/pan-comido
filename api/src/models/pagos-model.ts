import { Type } from "typebox";
import type { Pedido } from "./pedido-model.ts";
import type { Usuario } from "./usuarios-models.ts";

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
  id_usuario: Type.Integer(),
});

export const PagoInput = Type.Object({
  importe: Type.Number(),
  metodo_pago: MetodoPago,
});


export type PagoInput = Type.Static<typeof PagoInput>;
export type Pago = Type.Static<typeof Pago> &
  Pick<Pedido, "id_pedido"> &
  Pick<Usuario, "id_usuario">;