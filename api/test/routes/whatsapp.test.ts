import { test } from "node:test";
import assert from "node:assert";
import { createHmac } from "node:crypto";

// Valores de prueba. Se ponen ANTES de levantar la app: loadEnvFile no pisa
// variables que ya existen, así que el .env real no se usa en estos tests.
const VERIFY_TOKEN = "token-de-test";
const APP_SECRET = "secreto-de-test";
process.env.WHATSAPP_VERIFY_TOKEN = VERIFY_TOKEN;
process.env.WHATSAPP_APP_SECRET = APP_SECRET;
// Sin access token el eco no se envía: los tests no le escriben a nadie
process.env.WHATSAPP_ACCESS_TOKEN = "";
process.env.WHATSAPP_PHONE_NUMBER_ID = "";
process.env.FRONT_URL = process.env.FRONT_URL || "http://localhost:4200";

const { build } = await import("../helper.js");

// Lo mismo que hace Meta: HMAC-SHA256 del cuerpo con el app secret
function firmar(cuerpo: string, secreto = APP_SECRET): string {
  return "sha256=" + createHmac("sha256", secreto).update(cuerpo).digest("hex");
}

const mensajeDePrueba = JSON.stringify({
  object: "whatsapp_business_account",
  entry: [
    {
      id: "0",
      changes: [
        {
          field: "messages",
          value: {
            messaging_product: "whatsapp",
            contacts: [{ wa_id: "59899123456", profile: { name: "Prueba" } }],
            messages: [
              { from: "59899123456", id: "wamid.test", type: "text", text: { body: "hola ñandú" } },
            ],
          },
        },
      ],
    },
  ],
});

// ---------- GET /whatsapp/webhook (verificación) ----------

test("GET /whatsapp/webhook con el token correcto devuelve 200 y el challenge", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/whatsapp/webhook",
    query: { "hub.mode": "subscribe", "hub.verify_token": VERIFY_TOKEN, "hub.challenge": "1158201444" },
  });

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.payload, "1158201444");
  assert.match(String(res.headers["content-type"]), /text\/plain/);
});

test("GET /whatsapp/webhook con un token incorrecto devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/whatsapp/webhook",
    query: { "hub.mode": "subscribe", "hub.verify_token": "otro", "hub.challenge": "123" },
  });

  assert.strictEqual(res.statusCode, 403);
});

test("GET /whatsapp/webhook con un modo distinto de subscribe devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/whatsapp/webhook",
    query: { "hub.mode": "unsubscribe", "hub.verify_token": VERIFY_TOKEN, "hub.challenge": "123" },
  });

  assert.strictEqual(res.statusCode, 403);
});

test("GET /whatsapp/webhook sin parámetros devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/whatsapp/webhook" });

  assert.strictEqual(res.statusCode, 403);
});

// ---------- POST /whatsapp/webhook (mensajes) ----------

test("POST /whatsapp/webhook firmado por Meta devuelve 200", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": firmar(mensajeDePrueba) },
    payload: mensajeDePrueba,
  });

  assert.strictEqual(res.statusCode, 200);
});

test("POST /whatsapp/webhook con estados firmados devuelve 200", async (t) => {
  const app = await build(t);
  const estados = JSON.stringify({
    entry: [
      {
        changes: [
          {
            value: {
              statuses: [
                {
                  id: "wamid.test",
                  status: "failed",
                  errors: [{ code: 131047, title: "Re-engagement message", error_data: { details: "fuera de la ventana" } }],
                },
                { id: "wamid.otro", status: "read", errors: [{ code: 1, title: "sin detalles", message: "texto" }] },
                { id: "wamid.mas", status: "sent", errors: [{ code: 2, title: "nada" }] },
              ],
            },
          },
          {},
        ],
      },
      {},
    ],
  });

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": firmar(estados) },
    payload: estados,
  });

  assert.strictEqual(res.statusCode, 200);
});

test("POST /whatsapp/webhook con un mensaje que no es texto devuelve 200", async (t) => {
  const app = await build(t);
  const imagen = JSON.stringify({
    entry: [{ changes: [{ value: { messages: [{ from: "59899123456", id: "wamid.img", type: "image" }] } }] }],
  });

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": firmar(imagen) },
    payload: imagen,
  });

  assert.strictEqual(res.statusCode, 200);
});

test("POST /whatsapp/webhook sin firma devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json" },
    payload: mensajeDePrueba,
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /whatsapp/webhook firmado con otro secreto devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: {
      "content-type": "application/json",
      "x-hub-signature-256": firmar(mensajeDePrueba, "secreto-equivocado"),
    },
    payload: mensajeDePrueba,
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /whatsapp/webhook con el cuerpo modificado después de firmar devuelve 403", async (t) => {
  const app = await build(t);
  const firma = firmar(mensajeDePrueba);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": firma },
    payload: mensajeDePrueba.replace("hola", "chau"),
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /whatsapp/webhook con una firma con otro formato devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": "abc123" },
    payload: mensajeDePrueba,
  });

  assert.strictEqual(res.statusCode, 403);
});

test("POST /whatsapp/webhook con JSON inválido devuelve 400", async (t) => {
  const app = await build(t);
  const roto = "{ esto no es json";

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": firmar(roto) },
    payload: roto,
  });

  assert.strictEqual(res.statusCode, 400);
});

test("el resto de la API sigue parseando JSON con el parser normal", async (t) => {
  const app = await build(t);

  // /auth/login/username existe y recibe JSON: si el parser de /whatsapp se
  // filtrara al resto de la API, esto no daría el error estándar de Fastify
  const res = await app.inject({
    method: "POST",
    url: "/auth/login/username",
    headers: { "content-type": "application/json" },
    payload: "{ esto no es json",
  });

  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(JSON.parse(res.payload).code, "FST_ERR_CTP_INVALID_JSON_BODY");
});

// ---------- GET /whatsapp/login (enlace del bot) ----------

test("GET /whatsapp/login redirige al login del frontend", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/whatsapp/login" });

  assert.strictEqual(res.statusCode, 302);
  assert.strictEqual(res.headers.location, `${process.env.FRONT_URL!.replace(/\/+$/, "")}/login`);
});

test("GET /whatsapp/login pasa el teléfono al login del frontend", async (t) => {
  const app = await build(t);

  const res = await app.inject({ url: "/whatsapp/login?telefono=092474090" });

  assert.strictEqual(res.statusCode, 302);
  assert.strictEqual(
    res.headers.location,
    `${process.env.FRONT_URL!.replace(/\/+$/, "")}/login?telefono=092474090`,
  );
});

test("GET /whatsapp/login rechaza un teléfono con formato inválido", async (t) => {
  const app = await build(t);

  for (const telefono of ["59892474090", "92474090", "09247409x", "https://otro.sitio"]) {
    const res = await app.inject({ url: `/whatsapp/login?telefono=${encodeURIComponent(telefono)}` });
    assert.strictEqual(res.statusCode, 400, telefono);
  }
});

test("GET /whatsapp/login sin FRONT_URL redirige al frontend local", async (t) => {
  const app = await build(t);
  const anterior = process.env.FRONT_URL;
  t.after(() => {
    process.env.FRONT_URL = anterior;
  });
  delete process.env.FRONT_URL;

  const res = await app.inject({ url: "/whatsapp/login" });

  assert.strictEqual(res.headers.location, "https://localhost:4200/login");
});

// ---------- pedido completo por el webhook ----------

test("POST /whatsapp/webhook procesa un pedido completo de punta a punta", async (t) => {
  const app = await build(t);
  const { productosRepository } = await import("../../src/repositories/productos-repository.ts");
  const nombre = "bizcocho webhook " + Date.now().toString(36).replace(/\d/g, "x");
  const producto = await productosRepository.create({
    nombre,
    descripcion: nombre,
    peso_masa_pronta: 1750,
    peso_unitario: 100,
    precio_unitario: 10,
    cantidad_por_lata: 20,
  });
  t.after(async () => {
    await productosRepository.delete(producto.id_producto);
  });
  const numero = "5989" + String(Date.now()).slice(-7);

  for (const texto of ["pedido", `2 ${nombre}`, "listo", "si"]) {
    const cuerpo = JSON.stringify({
      entry: [{ changes: [{ value: { messages: [{ from: numero, id: "wamid.p", type: "text", text: { body: texto } }] } }] }],
    });
    const res = await app.inject({
      method: "POST",
      url: "/whatsapp/webhook",
      headers: { "content-type": "application/json", "x-hub-signature-256": firmar(cuerpo) },
      payload: cuerpo,
    });
    assert.strictEqual(res.statusCode, 200, texto);
  }
});
