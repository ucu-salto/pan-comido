import { test } from "node:test";
import assert from "node:assert";
import { existsSync } from "node:fs";
import * as path from "node:path";
import { randomBytes } from "node:crypto";

// Estos tests usan la base sin levantar la app: cargamos el .env como app.ts
const env = path.join(import.meta.dirname, "../../../.env");
if (existsSync(env)) process.loadEnvFile(env);

const { buscarComando, comandos, dividirEnMensajes, listaDeComandos, MAXIMO_CARACTERES, normalizar, responderMensaje, urlLogin } = await import(
  "../../src/services/chatbot.ts"
);
const { productosRepository } = await import("../../src/repositories/productos-repository.ts");

// Producto de prueba con descripción única, que se borra al terminar
async function crearProducto(t: { after: (fn: () => Promise<void>) => void }, precio = 10) {
  const descripcion = "Pan de campo " + randomBytes(6).toString("hex");
  const producto = await productosRepository.create({
    nombre: descripcion,
    descripcion,
    peso_masa_pronta: 1750,
    peso_unitario: 123,
    precio_unitario: precio,
    cantidad_por_lata: 20,
  });
  t.after(async () => {
    await productosRepository.delete(producto.id_producto);
  });
  return producto;
}

// ---------- normalizar ----------

test("normalizar pasa a minúscula y saca tildes y signos", () => {
  assert.strictEqual(normalizar("¿Tienen MENÚ?"), "tienen menu");
  assert.strictEqual(normalizar("  Precios!!!  "), "precios");
  assert.strictEqual(normalizar("Señor, ¿el menú?"), "senor el menu");
});

// ---------- buscarComando ----------

test("detecta menu escrito de distintas formas", () => {
  for (const texto of ["menu", "Menú", "MENÚ!", "¿me pasás el menú por favor?"]) {
    assert.strictEqual(buscarComando(texto)?.palabras[0], "menu", texto);
  }
});

test("detecta precios en singular y plural", () => {
  for (const texto of ["precios", "Precio?", "¿qué precios tienen?"]) {
    assert.strictEqual(buscarComando(texto)?.palabras[0], "precios", texto);
  }
});

test("no detecta comandos dentro de otras palabras", () => {
  assert.strictEqual(buscarComando("menudo pan"), null);
  assert.strictEqual(buscarComando("preciosa tarde"), null);
});

test("no detecta nada en un saludo ni en un mensaje vacío", () => {
  assert.strictEqual(buscarComando("hola"), null);
  assert.strictEqual(buscarComando(""), null);
});

// ---------- lista de comandos ----------

test("la lista de comandos incluye cada comando con su descripción", () => {
  const lista = listaDeComandos();

  for (const c of comandos) {
    assert.ok(lista.includes(`*${c.palabras[0]}*`), c.palabras[0]);
    assert.ok(lista.includes(c.descripcion), c.descripcion);
  }
});

test("si el mensaje no es un comando responde con la lista de comandos", async () => {
  const respuesta = await responderMensaje("hola, buen día");

  assert.strictEqual(respuesta.comando, null);
  assert.strictEqual(respuesta.texto, listaDeComandos());
});

test("un mensaje vacío (por ejemplo una foto) responde con la lista de comandos", async () => {
  const respuesta = await responderMensaje("");

  assert.strictEqual(respuesta.comando, null);
  assert.strictEqual(respuesta.texto, listaDeComandos());
});

// ---------- menú ----------

test("menú muestra los productos activos de la base", async (t) => {
  const producto = await crearProducto(t);

  const respuesta = await responderMensaje("menú");

  assert.strictEqual(respuesta.comando, "menu");
  assert.ok(respuesta.texto.includes(producto.descripcion!));
});

test("menú no muestra los productos desactivados", async (t) => {
  const producto = await crearProducto(t);
  await productosRepository.deactivate(producto.id_producto);

  const respuesta = await responderMensaje("menu");

  assert.ok(!respuesta.texto.includes(producto.descripcion!));
});

test("menú y precios omiten productos de prueba", async (t) => {
  const nombres = [
    `Producto 1 ${randomBytes(10).toString("hex")}`,
    randomBytes(10).toString("hex"),
  ];
  const productos = await Promise.all(
    nombres.map((nombre, i) =>
      productosRepository.create({
        nombre,
        descripcion: i === 1 ? "producto de prueba" : null,
        peso_masa_pronta: 1750,
        peso_unitario: 123,
        precio_unitario: 10,
        cantidad_por_lata: 20,
      }),
    ),
  );
  t.after(async () => {
    await Promise.all(productos.map((producto) => productosRepository.delete(producto.id_producto)));
  });

  for (const comando of ["menú", "precios"]) {
    const respuesta = await responderMensaje(comando);
    for (const nombre of nombres) assert.ok(!respuesta.texto.includes(nombre), respuesta.texto);
  }
});

// ---------- precios ----------

test("precios muestra precio y peso de cada producto activo", async (t) => {
  const producto = await crearProducto(t, 1234.5);

  const respuesta = await responderMensaje("precios");

  assert.strictEqual(respuesta.comando, "precios");
  assert.ok(respuesta.texto.includes(`${producto.descripcion} (123 g): $ 1.234,5`), respuesta.texto);
});

test("precios no muestra los productos desactivados", async (t) => {
  const producto = await crearProducto(t);
  await productosRepository.deactivate(producto.id_producto);

  const respuesta = await responderMensaje("precio");

  assert.ok(!respuesta.texto.includes(producto.descripcion!));
});

// ---------- mensajes largos ----------

test("un texto corto queda en un solo mensaje", () => {
  assert.deepStrictEqual(dividirEnMensajes("hola\nchau"), ["hola\nchau"]);
});

test("un texto largo se divide entre líneas sin pasar el máximo de WhatsApp", () => {
  const lineas = Array.from({ length: 300 }, (_, i) => `• producto número ${i} con un nombre bastante largo`);
  const texto = lineas.join("\n");

  const partes = dividirEnMensajes(texto);

  assert.ok(partes.length > 1);
  for (const parte of partes) assert.ok(parte.length <= MAXIMO_CARACTERES);
  // no se pierde ni se corta ninguna línea
  assert.strictEqual(partes.join("\n"), texto);
});

test("una sola línea más larga que el máximo se corta a la fuerza", () => {
  const partes = dividirEnMensajes("a".repeat(25), 10);

  assert.deepStrictEqual(partes, ["a".repeat(10), "a".repeat(10), "a".repeat(5)]);
});

// ---------- enlace al login ----------

test("el enlace al login usa WHATSAPP_URL_SITIO", (t) => {
  const anteriores = { sitio: process.env.WHATSAPP_URL_SITIO, front: process.env.FRONT_URL };
  t.after(() => {
    process.env.WHATSAPP_URL_SITIO = anteriores.sitio ?? "";
    process.env.FRONT_URL = anteriores.front;
  });

  process.env.FRONT_URL = "https://localhost:4200";
  process.env.WHATSAPP_URL_SITIO = "https://algo.trycloudflare.com/";

  assert.strictEqual(urlLogin(), "https://algo.trycloudflare.com/login");
});

test("sin WHATSAPP_URL_SITIO el enlace usa FRONT_URL", (t) => {
  const anteriores = { sitio: process.env.WHATSAPP_URL_SITIO, front: process.env.FRONT_URL };
  t.after(() => {
    process.env.WHATSAPP_URL_SITIO = anteriores.sitio ?? "";
    process.env.FRONT_URL = anteriores.front;
  });

  process.env.WHATSAPP_URL_SITIO = "";
  process.env.FRONT_URL = "https://pancomido.example";

  assert.strictEqual(urlLogin(), "https://pancomido.example/login");
});

test("sin ninguna de las dos usa el frontend local", (t) => {
  const anteriores = { sitio: process.env.WHATSAPP_URL_SITIO, front: process.env.FRONT_URL };
  t.after(() => {
    process.env.WHATSAPP_URL_SITIO = anteriores.sitio ?? "";
    process.env.FRONT_URL = anteriores.front;
  });

  delete process.env.WHATSAPP_URL_SITIO;
  delete process.env.FRONT_URL;

  assert.strictEqual(urlLogin(), "https://localhost:4200/login");
});

test("ingresar, login, entrar y cuenta responden con el enlace al login", async () => {
  for (const texto of ["ingresar", "Login", "quiero entrar", "¿Cómo creo una cuenta?"]) {
    const respuesta = await responderMensaje(texto);

    assert.strictEqual(respuesta.comando, "ingresar", texto);
    assert.ok(respuesta.texto.includes(urlLogin()), texto);
  }
});

test("la lista de comandos también trae el enlace al login", () => {
  assert.ok(listaDeComandos().includes(urlLogin()));
});
