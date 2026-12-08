import Type from "typebox";

export const LoginInput = Type.Object({
  username: Type.String({ minLength: 1, maxLength: 20 }),
  password: Type.String({ minLength: 1 }),
});

export type LoginInput = Type.Static<typeof LoginInput>;

export const RefreshInput = Type.Object({
  refresh_token: Type.String({ minLength: 1 }),
});

export type RefreshInput = Type.Static<typeof RefreshInput>;

export const TokensResponse = Type.Object({
  access_token: Type.String(),
  refresh_token: Type.String(),
});

export type TokensResponse = Type.Static<typeof TokensResponse>;

// Respuesta del login: solo el access token.
// El refresh token viaja en la cookie refreshToken.
export const TokenResponse = Type.Object({
  token: Type.String(),
});

export type TokenResponse = Type.Static<typeof TokenResponse>;
