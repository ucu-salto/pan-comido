import { test } from "node:test";
import assert from "node:assert";
import { build } from "../../helper.js";
import {
  crearProduccionDePrueba,
  ID_INEXISTENTE,
} from "../../producciones-helper.ts";
import { produccionesRepository } from "../../../src/repositories/producciones-repository.ts";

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
    url: `/producciones/${creada.id_produccion}`,
  });
  const segunda = await app.inject({
    method: "DELETE",
    url: `/producciones/${creada.id_produccion}`,
  });

  assert.strictEqual(primera.statusCode, 204);
  assert.strictEqual(segunda.statusCode, 404);
});

test("DELETE /producciones/:id inexistente devuelve 404", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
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
    url: "/producciones/abc",
  });

  assert.strictEqual(res.statusCode, 400);
});

// Producción con pedidos no se puede eliminar.
test("DELETE /producciones/:id con pedidos asociados devuelve 409", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "DELETE",
    url: "/producciones/1",
  });

  assert.strictEqual(res.statusCode, 409);
  assert.match(JSON.parse(res.payload).message, /pedidos asociados/);
});
