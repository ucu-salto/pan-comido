import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearContextoDePrueba,
  crearRelacionDePrueba,
  ID_INEXISTENTE,
} from "../producto-ingredientes-helper.ts";
import { productoIngredientesRepository } from "../../src/repositories/producto-ingredientes-repository.ts";

// Antes de los tests: login con el admin del seed para obtener el token
let token: string;

before(async () => {
  const app = await build({ after: test.after });
  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "admin", password: "5678" },
  });
  token = JSON.parse(res.payload).token;
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente quita el ingrediente", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 10);

  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${contexto.producto.id_producto}/ingredientes/${contexto.ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 204);
  assert.strictEqual(
    await productoIngredientesRepository.getByIds(
      contexto.producto.id_producto,
      contexto.ingrediente.id_ingrediente,
    ),
    null,
  );
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente sin relación devuelve 404", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "El ingrediente no está asociado al producto",
  );
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente con producto inexistente devuelve 404", async (t) => {
  const app = await build(t);
  const { ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${ID_INEXISTENTE}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/productos/abc/ingredientes/abc",
    headers: { authorization: "Bearer " + token },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente sin token devuelve 401", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
  });

  assert.strictEqual(res.statusCode, 401);
});

test("DELETE /productos/:id/ingredientes/:id_ingrediente con un panadero devuelve 403", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "DELETE",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + tokenPanadero },
  });

  assert.strictEqual(res.statusCode, 403);
});
