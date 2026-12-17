import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import {
  crearContextoDePrueba,
  crearRelacionDePrueba,
  ID_INEXISTENTE,
} from "../producto-ingredientes-helper.ts";
import type { ProductoIngrediente } from "../../src/models/producto-ingredientes-model.ts";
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

test("PUT /productos/:id/ingredientes/:id_ingrediente modifica la cantidad", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 10);

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${contexto.producto.id_producto}/ingredientes/${contexto.ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
    payload: { cantidad: 30 },
  });
  const relacion: ProductoIngrediente = JSON.parse(res.payload);

  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(relacion, {
    id_producto: contexto.producto.id_producto,
    id_ingrediente: contexto.ingrediente.id_ingrediente,
    cantidad: 30,
  });
  assert.deepStrictEqual(
    await productoIngredientesRepository.getByIds(
      contexto.producto.id_producto,
      contexto.ingrediente.id_ingrediente,
    ),
    relacion,
  );
});

test("PUT /productos/:id/ingredientes/:id_ingrediente sin relación devuelve 404", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
    payload: { cantidad: 30 },
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "El ingrediente no está asociado al producto",
  );
});

test("PUT /productos/:id/ingredientes/:id_ingrediente con producto inexistente devuelve 404", async (t) => {
  const app = await build(t);
  const { ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${ID_INEXISTENTE}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
    payload: { cantidad: 30 },
  });

  assert.strictEqual(res.statusCode, 404);
});

test("PUT /productos/:id/ingredientes/:id_ingrediente con cantidad inválida devuelve 400", async (t) => {
  const app = await build(t);
  const contexto = await crearContextoDePrueba(t);
  await crearRelacionDePrueba(contexto, 10);

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${contexto.producto.id_producto}/ingredientes/${contexto.ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + token },
    payload: { cantidad: 0 },
  });

  assert.strictEqual(res.statusCode, 400);
});

test("PUT /productos/:id/ingredientes/:id_ingrediente sin token devuelve 401", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
    payload: { cantidad: 30 },
  });

  assert.strictEqual(res.statusCode, 401);
});

test("PUT /productos/:id/ingredientes/:id_ingrediente con un panadero devuelve 403", async (t) => {
  const app = await build(t);
  const { producto, ingrediente } = await crearContextoDePrueba(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "panadero", password: "5678" },
  });
  const tokenPanadero = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "PUT",
    url: `/productos/${producto.id_producto}/ingredientes/${ingrediente.id_ingrediente}`,
    headers: { authorization: "Bearer " + tokenPanadero },
    payload: { cantidad: 30 },
  });

  assert.strictEqual(res.statusCode, 403);
});
