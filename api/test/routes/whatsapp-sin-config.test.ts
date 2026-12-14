import { test } from "node:test";
import assert from "node:assert";

// Sin WHATSAPP_VERIFY_TOKEN ni WHATSAPP_APP_SECRET (como un compañero sin el .env
// de WhatsApp): la API arranca igual, pero el webhook rechaza todo.
// Va en un archivo aparte porque cada archivo de tests corre en su propio proceso.
process.env.WHATSAPP_VERIFY_TOKEN = "";
process.env.WHATSAPP_APP_SECRET = "";
process.env.WHATSAPP_ACCESS_TOKEN = "";
process.env.WHATSAPP_PHONE_NUMBER_ID = "";
process.env.FRONT_URL = process.env.FRONT_URL || "http://localhost:4200";

const { build } = await import("../helper.js");

test("sin WHATSAPP_VERIFY_TOKEN el GET de verificación devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/whatsapp/webhook",
    query: { "hub.mode": "subscribe", "hub.verify_token": "", "hub.challenge": "123" },
  });

  assert.strictEqual(res.statusCode, 403);
});

test("sin WHATSAPP_APP_SECRET el POST devuelve 403", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/whatsapp/webhook",
    headers: { "content-type": "application/json", "x-hub-signature-256": "sha256=00" },
    payload: "{}",
  });

  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(JSON.parse(res.payload).message, "Falta configurar WHATSAPP_APP_SECRET");
});
