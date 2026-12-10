import Type from "typebox";

export const LoginInput = Type.Object({
  username: Type.String({ minLength: 1, maxLength: 20 }),
  password: Type.String({ minLength: 1 }),
});

export type LoginInput = Type.Static<typeof LoginInput>;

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
