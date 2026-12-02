import Type from "typebox";

export const Usuario = Type.Object({
  id_usuario: Type.Number(),
  username: Type.String(),
  nombre: Type.String(),
  email: Type.String(),
  rol: Type.Union([
    Type.Literal("ADMIN"),
    Type.Literal("PANADERO"),
    Type.Literal("RECEPCION"),
    Type.Literal("CLIENTE"),
  ]),
  fecha_desactivado: Type.Union([
    Type.Null(),
    Type.String({ format: "date-time" }),
  ]),
  activo: Type.Boolean(),
});

export type Usuario = Type.Static<typeof Usuario>;

export const UsuarioInput = Type.Object({
  username: Type.String({ minLength: 1, maxLength: 20 }),
  nombre: Type.String({ minLength: 1 }),
  email: Type.String({ minLength: 1, maxLength: 254 }),
  rol: Type.Union([
    Type.Literal("ADMIN"),
    Type.Literal("PANADERO"),
    Type.Literal("RECEPCION"),
    Type.Literal("CLIENTE"),
  ]),
});

export type UsuarioInput = Type.Static<typeof UsuarioInput>;

export const UsuarioParams = Type.Object({
  id_usuario: Type.Integer(),
});
