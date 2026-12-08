import Type from "typebox";
import { Usuario } from "./usuarios-models.ts";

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

export const LoginResponse = Type.Object({
  access_token: Type.String(),
  refresh_token: Type.String(),
  usuario: Usuario,
});

export type LoginResponse = Type.Static<typeof LoginResponse>;
