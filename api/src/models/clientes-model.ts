import { Type } from "typebox";

export const Cliente = Type.Object({
    id: Type.Number(),
    telefono: Type.String(),
    saldo: Type.Number(),
    ultimoPedido: Type.String({ format: "date-time" }),
    ultimoPago: Type.String({ format: "date-time" }),
});

export type Cliente = {
    id: number;
    telefono: string;
    saldo: number;
    ultimoPedido: Date;
    ultimoPago: Date;
}