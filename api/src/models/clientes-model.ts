import { Type } from "typebox";
import { Usuario, UsuarioInput } from "./usuarios-models.ts";

export const Cliente = Type.Object({
  ...Usuario.properties,
  id_cliente: Type.Integer(),
  telefono: Type.String(),
  saldo: Type.Number(),
  ultimo_pedido: Type.Union([
    Type.String({ format: "date-time" }),
    Type.Null(),
  ]),
  ultimo_pago: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
});

export const ClienteInput = Type.Object({
  username: UsuarioInput.properties.username,
  nombre: UsuarioInput.properties.nombre,
  email: UsuarioInput.properties.email,
  telefono: Type.String(),
});

export const ClienteUpdate = Type.Object({
  username: Type.Optional(UsuarioInput.properties.username),
  nombre: Type.Optional(UsuarioInput.properties.nombre),
  email: Type.Optional(UsuarioInput.properties.email),
  telefono: Type.Optional(Type.String()),
});

export type Cliente = Type.Static<typeof Cliente>;
export type ClienteInput = Type.Static<typeof ClienteInput>;
export type ClienteUpdate = Type.Static<typeof ClienteUpdate>;
