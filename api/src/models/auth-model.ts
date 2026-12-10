import Type from "typebox";

// Login del cliente con su teléfono (clientes.telefono)
export const TelefonoLoginInput = Type.Object({
  telefono: Type.String({ minLength: 1, maxLength: 30 }),
  password: Type.String({ minLength: 1 }),
});

export type TelefonoLoginInput = Type.Static<typeof TelefonoLoginInput>;

export const LoginInput = Type.Object({
  username: Type.String({ minLength: 1, maxLength: 20 }),
  password: Type.String({ minLength: 1 }),
});

export type LoginInput = Type.Static<typeof LoginInput>;

// El usuario logueado cambia su propia contraseña.
// La nueva: solo números, mínimo 4 dígitos.
export const CambiarPasswordInput = Type.Object({
  password_actual: Type.String({ minLength: 1 }),
  password_nueva: Type.String({ pattern: "^[0-9]{4,}$" }),
  password_repetida: Type.String({ pattern: "^[0-9]{4,}$" }),
});

export type CambiarPasswordInput = Type.Static<typeof CambiarPasswordInput>;

// Respuesta del login y del refresh: solo el access token.
// El refresh token viaja en la cookie refreshToken.
export const TokenResponse = Type.Object({
  token: Type.String(),
});

export type TokenResponse = Type.Static<typeof TokenResponse>;

// Contraseña nueva que escribe el admin: solo números, mínimo 4 dígitos
export const PasswordInput = Type.Object({
  password: Type.String({ pattern: "^[0-9]{4,}$" }),
});

export type PasswordInput = Type.Static<typeof PasswordInput>;
