import { Type } from "typebox";

export const Cliente = Type.Object({
    id: Type.Number(),
    telefono: Type.String(),
    saldo: Type.Number(),
    ultimoPedido: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
    ultimoPago: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
});

export type Cliente = {
    id: number;
    telefono: string;
    saldo: number;
    ultimoPedido: Date | null;
    ultimoPago: Date | null;
}