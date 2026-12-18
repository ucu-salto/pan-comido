import { before, test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import {
  crearProduccionDePrueba,
  ID_INEXISTENTE,
} from "../../producciones-helper.ts";
import { produccionesRepository } from "../../../src/repositories/producciones-repository.ts";

// Token de admin del seed para las rutas protegidas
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

// test("DELETE /producciones/:id elimina la producción", async (t) => {
//   const app = await build(t);
//   const creada = await crearProduccionDePrueba(t);

//   const res = await app.inject({
//     method: "DELETE",
//     url: `/producciones/${creada.id_produccion}`,
//   });

//   assert.strictEqual(res.statusCode, 204);
//   assert.strictEqual(
//     await produccionesRepository.getById(creada.id_produccion),
//     null,
//   );
// });

test("DELETE /producciones/:id dos veces devuelve 404 la segunda", async (t) => {
  const app = await build(t);
  const creada = await crearProduccionDePrueba(t);

  const primera = await app.inject({
    method: "DELETE",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${creada.id_produccion}`,
  });
  const segunda = await app.inject({
    method: "DELETE",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${creada.id_produccion}`,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /producciones/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    headers: { authorization: "Bearer " + token },
    url: `/producciones/${ID_INEXISTENTE}`,
  });

  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(
    JSON.parse(res.payload).message,
    "Producción no encontrada",
  );
});

test("DELETE /producciones/:id con texto devuelve 400", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    headers: { authorization: "Bearer " + token },
    url: "/producciones/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});

// Producción con pedidos no se puede eliminar.
test("DELETE /producciones/:id con pedidos asociados devuelve 409", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    headers: { authorization: "Bearer " + token },
    url: "/producciones/1",
  });

  assert.strictEqual(res.statusCode, 409);
  assert.match(JSON.parse(res.payload).message, /pedidos asociados/);
});

test("DELETE /producciones sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/producciones/1",
  });

  assert.strictEqual(res.statusCode, 401);
});

// Sin token 401, con cliente 403.
test("DELETE /producciones con un cliente devuelve 403", async (t) => {
  const app = await build(t);
  const login = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    payload: { username: "cliente1", password: "5678" },
  });
  const tokenCliente = JSON.parse(login.payload).token;

  const res = await app.inject({
    method: "DELETE",
    url: "/producciones/1",
    headers: { authorization: "Bearer " + tokenCliente },
  });

  assert.strictEqual(res.statusCode, 403);
});
