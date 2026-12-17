import { test } from "node:test";
import assert from "node:assert";
import { build } from "../helper.js";
import { headersConRol } from "../auth-helper.ts";
import { ID_INEXISTENTE } from "../usuarios-helper.ts";
import { crearPedidoDePrueba, prepararDatos } from "../pedidos-helper.ts";

// Permisos de las rutas de usuarios y pedidos. Ninguna de estas pruebas crea
// datos: sin token la respuesta es 401 y con un rol no permitido es 403, los dos
// antes de que el handler toque la base.

type Ruta = { metodo: string; url: string; payload?: any };

const pedidoValido = {
  id_cliente: ID_INEXISTENTE,
  fecha_entrega: "2031-01-01T10:00:00",
  productos: [{ id_producto: ID_INEXISTENTE, cantidad: 1 }],
};

// ---------- usuarios: todo es solo del ADMIN ----------

const rutasUsuarios: Ruta[] = [
  { metodo: "GET", url: "/usuarios" },
  { metodo: "GET", url: "/usuarios/1" },
  {
    metodo: "POST",
    url: "/usuarios",
    payload: { username: "x", nombre: "x", email: "x@test.com", rol: "CLIENTE" },
  },
  {
    metodo: "PUT",
    url: "/usuarios/1",
    payload: { username: "x", nombre: "x", email: "x@test.com", rol: "CLIENTE" },
  },
  { metodo: "PATCH", url: "/usuarios/1", payload: { activo: false } },
  { metodo: "PUT", url: "/usuarios/1/password", payload: { password: "1234" } },
  { metodo: "DELETE", url: "/usuarios/1" },
  { metodo: "DELETE", url: "/usuarios/1/sesiones" },
];

for (const ruta of rutasUsuarios) {
  test(`${ruta.metodo} ${ruta.url} sin token devuelve 401`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: ruta.metodo as any,
      url: ruta.url,
      payload: ruta.payload,
    });

    assert.strictEqual(res.statusCode, 401);
  });

  for (const rol of ["RECEPCION", "PANADERO", "CLIENTE"] as const) {
    test(`${ruta.metodo} ${ruta.url} con rol ${rol} devuelve 403`, async (t) => {
      const app = await build(t);

      const res = await app.inject({
        method: ruta.metodo as any,
        url: ruta.url,
        headers: headersConRol(app, rol),
        payload: ruta.payload,
      });

      assert.strictEqual(res.statusCode, 403);
    });
  }
}

// ---------- pedidos ----------

const PERSONAL = ["ADMIN", "RECEPCION", "PANADERO"] as const;

const rutasPedidosDelPersonal: Ruta[] = [
  { metodo: "GET", url: "/pedidos" },
  {
    metodo: "PATCH",
    url: `/pedidos/${ID_INEXISTENTE}/estado`,
    payload: { estado: "ENTREGADO" },
  },
];

for (const ruta of rutasPedidosDelPersonal) {
  test(`${ruta.metodo} ${ruta.url} sin token devuelve 401`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: ruta.metodo as any,
      url: ruta.url,
      payload: ruta.payload,
    });

    assert.strictEqual(res.statusCode, 401);
  });

  test(`${ruta.metodo} ${ruta.url} con rol CLIENTE devuelve 403`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: ruta.metodo as any,
      url: ruta.url,
      headers: headersConRol(app, "CLIENTE"),
      payload: ruta.payload,
    });

    assert.strictEqual(res.statusCode, 403);
  });

  for (const rol of PERSONAL) {
    test(`${ruta.metodo} ${ruta.url} con rol ${rol} pasa la proteccion`, async (t) => {
      const app = await build(t);

      const res = await app.inject({
        method: ruta.metodo as any,
        url: ruta.url,
        headers: headersConRol(app, rol),
        payload: ruta.payload,
      });

      assert.notStrictEqual(res.statusCode, 401);
      assert.notStrictEqual(res.statusCode, 403);
    });
  }
}

// ---------- pedidos: editar (solo ADMIN) ----------

const urlEditar = `/pedidos/${ID_INEXISTENTE}`;

test("PUT /pedidos/:id sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: urlEditar,
    payload: pedidoValido,
  });

  assert.strictEqual(res.statusCode, 401);
});

for (const rol of ["RECEPCION", "PANADERO", "CLIENTE"] as const) {
  test(`PUT /pedidos/:id con rol ${rol} devuelve 403`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "PUT",
      url: urlEditar,
      headers: headersConRol(app, rol),
      payload: pedidoValido,
    });

    assert.strictEqual(res.statusCode, 403);
  });
}

test("PUT /pedidos/:id con rol ADMIN pasa la proteccion", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PUT",
    url: urlEditar,
    headers: headersConRol(app, "ADMIN"),
    payload: pedidoValido,
  });

  // el pedido no existe: pasa la proteccion y responde 404
  assert.strictEqual(res.statusCode, 404);
});

// ---------- pedidos: ver un pedido (el cliente ve solo los suyos) ----------

test("GET /pedidos/:id sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "GET",
    url: `/pedidos/${ID_INEXISTENTE}`,
  });

  assert.strictEqual(res.statusCode, 401);
});

for (const rol of [...PERSONAL, "CLIENTE"] as const) {
  test(`GET /pedidos/:id con rol ${rol} pasa la proteccion`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "GET",
      url: `/pedidos/${ID_INEXISTENTE}`,
      headers: headersConRol(app, rol),
    });

    // el pedido no existe: pasa la proteccion y responde 404
    assert.strictEqual(res.statusCode, 404);
  });
}

test("GET /pedidos/:id: un cliente ve su pedido y no el de otro", async (t) => {
  const app = await build(t);
  const datos = await prepararDatos();
  t.after(datos.limpiar);
  const pedido = await crearPedidoDePrueba(datos);
  const tokenDe = (id_usuario: number) =>
    "Bearer " + app.jwt.sign({ id_usuario, username: "c", rol: "CLIENTE" });

  const propio = await app.inject({
    method: "GET",
    url: `/pedidos/${pedido.id_pedido}`,
    headers: { authorization: tokenDe(datos.id_cliente) },
  });
  const ajeno = await app.inject({
    method: "GET",
    url: `/pedidos/${pedido.id_pedido}`,
    headers: { authorization: tokenDe(datos.id_cliente + 1) },
  });

  assert.strictEqual(propio.statusCode, 200);
  assert.strictEqual(JSON.parse(propio.payload).id_pedido, pedido.id_pedido);
  assert.strictEqual(ajeno.statusCode, 404);
});

// ---------- pedidos: crear ----------

test("POST /pedidos sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    payload: pedidoValido,
  });

  assert.strictEqual(res.statusCode, 401);
});

test("POST /pedidos con rol CLIENTE a nombre de otro cliente devuelve 403", async (t) => {
  const app = await build(t);
  const token = app.jwt.sign({
    id_usuario: 5,
    username: "cliente",
    rol: "CLIENTE",
  });

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    headers: { authorization: "Bearer " + token },
    payload: { ...pedidoValido, id_cliente: 6 },
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /pedidos con rol CLIENTE a su propio nombre pasa la proteccion", async (t) => {
  const app = await build(t);
  const token = app.jwt.sign({
    id_usuario: ID_INEXISTENTE,
    username: "cliente",
    rol: "CLIENTE",
  });

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    headers: { authorization: "Bearer " + token },
    payload: pedidoValido,
  });

  assert.notStrictEqual(res.statusCode, 401);
  assert.notStrictEqual(res.statusCode, 403);
});

for (const rol of ["RECEPCION", "PANADERO"] as const) {
  test(`POST /pedidos con rol ${rol} devuelve 403`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "POST",
      url: "/pedidos",
      headers: headersConRol(app, rol),
      payload: pedidoValido,
    });

    assert.strictEqual(res.statusCode, 403);
  });
}

test("POST /pedidos con rol ADMIN pasa la proteccion", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/pedidos",
    headers: headersConRol(app, "ADMIN"),
    payload: pedidoValido,
  });

  assert.notStrictEqual(res.statusCode, 401);
  assert.notStrictEqual(res.statusCode, 403);
});

// ---------- pedidos: envasar un producto (solo ADMIN) ----------

const urlEnvasar = `/pedidos/${ID_INEXISTENTE}/productos/${ID_INEXISTENTE}`;

test("PATCH /pedidos/:id/productos/:id sin token devuelve 401", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "PATCH",
    url: urlEnvasar,
    payload: { envasado: true },
  });

  assert.strictEqual(res.statusCode, 401);
});

for (const rol of ["RECEPCION", "PANADERO", "CLIENTE"] as const) {
  test(`PATCH /pedidos/:id/productos/:id con rol ${rol} devuelve 403`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "PATCH",
      url: urlEnvasar,
      headers: headersConRol(app, rol),
      payload: { envasado: true },
    });

    assert.strictEqual(res.statusCode, 403);
  });
}

for (const rol of ["ADMIN"] as const) {
  test(`PATCH /pedidos/:id/productos/:id con rol ${rol} pasa la proteccion`, async (t) => {
    const app = await build(t);

    const res = await app.inject({
      method: "PATCH",
      url: urlEnvasar,
      headers: headersConRol(app, rol),
      payload: { envasado: true },
    });

    assert.notStrictEqual(res.statusCode, 401);
    assert.notStrictEqual(res.statusCode, 403);
  });
}
