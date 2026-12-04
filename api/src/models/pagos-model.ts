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

export const FiltroDeuda = Type.Object({
  id_cliente: Type.Optional(Type.Integer()),
  fecha_desde: Type.Optional(Type.String({ format: "date-time" })),
  fecha_hasta: Type.Optional(Type.String({ format: "date-time" })),
});

export const Deudor = Type.Object({
  id_pedido: Type.Integer(),
  id_cliente: Type.Integer(),
  nombre: Type.String(),
  importe: Type.Number(),
  saldo: Type.Number(),
  fecha_creacion: Type.String({ format: "date-time" }),
  fecha_entrega: Type.String({ format: "date-time" }),
  fecha_entregado: Type.Union([
    Type.String({ format: "date-time" }),
    Type.Null(),
  ]),
});

export type PagoInput = Type.Static<typeof PagoInput>;
export type FiltroDeuda = Type.Static<typeof FiltroDeuda>;
export type Deudor = Type.Static<typeof Deudor>;
export type Pago = Type.Static<typeof Pago> &
  Pick<Pedido, "id_pedido"> &
  Pick<Usuario, "id_usuario">;