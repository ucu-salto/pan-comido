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

// Al crear un usuario se puede mandar su contrasena (solo numeros, minimo 4,
// igual que PasswordInput). Si no viene, el usuario queda sin credenciales.
export const UsuarioCrearInput = Type.Object({
  ...UsuarioInput.properties,
  password: Type.Optional(Type.String({ pattern: "^[0-9]{4,}$" })),
});

export type UsuarioCrearInput = Type.Static<typeof UsuarioCrearInput>;

export const UsuarioParams = Type.Object({
  id_usuario: Type.Integer(),
});
