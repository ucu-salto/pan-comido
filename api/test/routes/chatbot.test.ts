import { test } from "node:test";
import assert from "node:assert";
import { existsSync } from "node:fs";
import * as path from "node:path";
import { randomBytes } from "node:crypto";

// Estos tests usan la base sin levantar la app: cargamos el .env como app.ts
const env = path.join(import.meta.dirname, "../../../.env");
if (existsSync(env)) process.loadEnvFile(env);

const {
  _envejecerSesion,
  buscarComando,
  buscarProducto,
  dividirEnMensajes,
  listaDeComandos,
  MAXIMO_CARACTERES,
  MINUTOS_SIN_RESPUESTA,
  normalizar,
  responderMensaje,
  telefonoLocal,
  TEXTO_CONFIRMACION,
  urlLogin,
} = await import("../../src/services/chatbot.ts");
const { productosRepository } = await import("../../src/repositories/productos-repository.ts");

type Contexto = { after: (fn: () => Promise<void> | void) => void };

// Producto de prueba con nombre único, que se borra al terminar
async function crearProducto(t: Contexto, precio = 10) {
  const nombre = "bizcocho " + randomBytes(4).toString("hex").replace(/\d/g, "x");
  const producto = await productosRepository.create({
    nombre,
    descripcion: nombre,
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

// Cada test usa su propio número, así los pedidos en curso no se mezclan
function numeroNuevo(): string {
  return "598" + String(Math.floor(Math.random() * 1e8)).padStart(8, "0");
}

// ---------- normalizar y comandos ----------

test("normalizar pasa a minúscula y saca tildes y signos", () => {
  assert.strictEqual(normalizar("¿Tienen MENÚ?"), "tienen menu");
  assert.strictEqual(normalizar("Catalán c/sésamo!"), "catalan c sesamo");
});

test("precios, precio y menú activan el comando precios", () => {
  for (const texto of ["precios", "Precio?", "¿me pasás el MENÚ?"]) {
    assert.strictEqual(buscarComando(texto)?.palabras[0], "precios", texto);
  }
});

test("repetir pedido activa repetir y no pedido", () => {
  for (const texto of ["Repetir pedido", "repetí mi pedido", "repetir"]) {
    assert.strictEqual(buscarComando(texto)?.nombre, "repetir pedido", texto);
  }
});

test("pedido, pedir e ingresar pedido activan el comando pedido", () => {
  for (const texto of ["pedido", "quiero pedir", "Ingresar pedido"]) {
    assert.strictEqual(buscarComando(texto)?.palabras[0], "pedido", texto);
  }
});

test("ingresar ya no es un comando (el enlace va en la lista)", () => {
  assert.strictEqual(buscarComando("ingresar"), null);
  assert.strictEqual(buscarComando("login"), null);
});

test("no detecta comandos dentro de otras palabras", () => {
  assert.strictEqual(buscarComando("preciosa tarde"), null);
  assert.strictEqual(buscarComando("menudo pan"), null);
});

test("la lista de comandos trae precios, pedido y el enlace al sitio", () => {
  const lista = listaDeComandos();

  assert.ok(lista.includes("*precios*"));
  assert.ok(lista.includes("*pedido*"));
  assert.ok(lista.includes("*repetir pedido*"));
  assert.ok(!lista.includes("*menu*"));
  assert.ok(!lista.includes("*ingresar*"));
  assert.ok(lista.includes(urlLogin()));
});

test("si el mensaje no es un comando responde con la lista", async () => {
  const numero = numeroNuevo();
  const respuesta = await responderMensaje("hola", numero);

  assert.strictEqual(respuesta.comando, null);
  assert.strictEqual(respuesta.texto, listaDeComandos(numero));
});

// ---------- precios ----------

test("precios muestra el menú con precio y peso", async (t) => {
  const producto = await crearProducto(t, 1234.5);

  const respuesta = await responderMensaje("precios", numeroNuevo());

  assert.strictEqual(respuesta.comando, "precios");
  assert.ok(respuesta.texto.includes(`${producto.descripcion} (123 g): $ 1.234,5`), respuesta.texto);
});

test("menú muestra lo mismo que precios", async () => {
  const precios = await responderMensaje("precios", numeroNuevo());
  const menu = await responderMensaje("menú", numeroNuevo());

  assert.strictEqual(menu.texto, precios.texto);
});

test("precios no muestra los productos desactivados", async (t) => {
  const producto = await crearProducto(t);
  await productosRepository.deactivate(producto.id_producto);

  const respuesta = await responderMensaje("precios", numeroNuevo());

  assert.ok(!respuesta.texto.includes(producto.descripcion!));
});

// ---------- buscarProducto ----------

test("encuentra un producto por su nombre, con cantidad 1", async (t) => {
  const producto = await crearProducto(t);

  const encontrado = await buscarProducto(producto.nombre.toUpperCase());

  assert.strictEqual(encontrado?.item.id_producto, producto.id_producto);
  assert.strictEqual(encontrado?.cantidad, 1);
});

test("encuentra un producto con la cantidad adelante y en plural", async (t) => {
  const producto = await crearProducto(t);
  const [primera, segunda] = producto.nombre.split(" ");

  const encontrado = await buscarProducto(`3 ${primera}s ${segunda}`);

  assert.strictEqual(encontrado?.item.id_producto, producto.id_producto);
  assert.strictEqual(encontrado?.cantidad, 3);
});

test("acepta un, una y uno como cantidad 1", async (t) => {
  const producto = await crearProducto(t);

  for (const articulo of ["un", "una", "uno"]) {
    const encontrado = await buscarProducto(`${articulo} ${producto.nombre}`);
    assert.strictEqual(encontrado?.cantidad, 1, articulo);
  }
});

test("no encuentra textos que no son productos", async () => {
  assert.strictEqual(await buscarProducto("listo, eso es todo"), null);
  assert.strictEqual(await buscarProducto(""), null);
  assert.strictEqual(await buscarProducto("3"), null);
});

test("no acepta cantidad 0", async (t) => {
  const producto = await crearProducto(t);

  assert.strictEqual(await buscarProducto(`0 ${producto.nombre}`), null);
});

test("no encuentra productos desactivados", async (t) => {
  const producto = await crearProducto(t);
  await productosRepository.deactivate(producto.id_producto);

  assert.strictEqual(await buscarProducto(producto.nombre), null);
});

// ---------- secuencia de pedido ----------

test("pedido arranca la secuencia y muestra el menú", async () => {
  const respuesta = await responderMensaje("ingresar pedido", numeroNuevo());

  assert.strictEqual(respuesta.comando, "pedido");
  assert.ok(respuesta.texto.includes("Empecemos tu pedido"));
  assert.ok(respuesta.texto.includes("Menú y precios"));
});

test("cada producto se suma al pedido actual con su precio y el total", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);

  await responderMensaje(`2 ${pan.nombre}`, numero);
  const respuesta = await responderMensaje(torta.nombre, numero);

  assert.ok(respuesta.texto.includes("Pedido actual"));
  assert.ok(respuesta.texto.includes(`${pan.nombre} x2: $ 20`), respuesta.texto);
  assert.ok(respuesta.texto.includes(`${torta.nombre} x1: $ 25`), respuesta.texto);
  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 45"), respuesta.texto);
});

test("el mismo producto dos veces suma la cantidad", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);

  await responderMensaje(pan.nombre, numero);
  const respuesta = await responderMensaje(`3 ${pan.nombre}`, numero);

  assert.ok(respuesta.texto.includes(`${pan.nombre} x4: $ 40`), respuesta.texto);
});

test("algo que no es un producto pide confirmación", async () => {
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);

  const respuesta = await responderMensaje("eso es todo", numero);

  assert.strictEqual(respuesta.texto, TEXTO_CONFIRMACION);
});

test("si confirma el pedido y la conversación vuelve al inicio", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje(`2 ${pan.nombre}`, numero);
  await responderMensaje("listo", numero);

  const respuesta = await responderMensaje("Sí", numero);
  const despues = await responderMensaje("hola", numero);

  assert.strictEqual(respuesta.comando, "pedido: confirmado");
  assert.ok(respuesta.texto.includes("Pedido confirmado"));
  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 20"));
  assert.deepStrictEqual(respuesta.pedidoConfirmado, {
    items: [{ id_producto: pan.id_producto, nombre: pan.nombre, precio_unitario: 10, cantidad: 2 }],
    total: 20,
  });
  assert.strictEqual(despues.texto, listaDeComandos(numero));
});

test("no sigue el pedido y se pueden agregar más productos", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje(pan.nombre, numero);
  await responderMensaje("me equivoqué", numero);

  const respuesta = await responderMensaje("no", numero);
  const despues = await responderMensaje(pan.nombre, numero);

  assert.strictEqual(respuesta.comando, "pedido: sigue");
  assert.ok(respuesta.texto.includes(`${pan.nombre} x1`));
  assert.ok(despues.texto.includes(`${pan.nombre} x2: $ 20`), despues.texto);
});

test("no sin productos todavía solo pide el próximo producto", async () => {
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje("algo", numero);

  const respuesta = await responderMensaje("no", numero);

  assert.strictEqual(respuesta.comando, "pedido: sigue");
  assert.ok(!respuesta.texto.includes("Pedido actual"));
});

test("cancelar descarta el pedido", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje(pan.nombre, numero);
  await responderMensaje("ya está", numero);

  const respuesta = await responderMensaje("CANCELAR", numero);
  const despues = await responderMensaje("hola", numero);

  assert.strictEqual(respuesta.comando, "pedido: cancelado");
  assert.strictEqual(respuesta.pedidoConfirmado, undefined);
  assert.strictEqual(despues.texto, listaDeComandos(numero));
});

test("una respuesta que no es si, no ni cancelar repite la pregunta", async () => {
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje("listo", numero);

  const respuesta = await responderMensaje("tal vez", numero);

  assert.ok(respuesta.texto.startsWith("No entendí tu respuesta."));
  assert.ok(respuesta.texto.includes(TEXTO_CONFIRMACION));
});

test("confirmar un pedido sin productos no registra nada", async () => {
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  await responderMensaje("nada", numero);

  const respuesta = await responderMensaje("si", numero);

  assert.strictEqual(respuesta.comando, "pedido: terminado vacío");
  assert.strictEqual(respuesta.pedidoConfirmado, undefined);
});

test("un pedido sin respuesta por mucho tiempo se descarta", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);
  _envejecerSesion(numero, MINUTOS_SIN_RESPUESTA + 1);

  const respuesta = await responderMensaje(pan.nombre, numero);

  assert.strictEqual(respuesta.texto, listaDeComandos(numero));
});

test("los pedidos de dos clientes no se mezclan", async (t) => {
  const pan = await crearProducto(t, 10);
  const ana = numeroNuevo();
  const beto = numeroNuevo();
  await responderMensaje("pedido", ana);
  await responderMensaje(`5 ${pan.nombre}`, ana);

  const respuestaBeto = await responderMensaje(pan.nombre, beto);
  const respuestaAna = await responderMensaje(pan.nombre, ana);

  assert.strictEqual(respuestaBeto.texto, listaDeComandos(beto));
  assert.ok(respuestaAna.texto.includes(`${pan.nombre} x6`), respuestaAna.texto);
});

// ---------- repetir pedido ----------

// Arma y confirma un pedido para un número
async function confirmarPedido(numero: string, ...mensajes: string[]) {
  await responderMensaje("pedido", numero);
  for (const m of mensajes) await responderMensaje(m, numero);
  await responderMensaje("listo", numero);
  return responderMensaje("si", numero);
}

test("repetir pedido sin pedidos anteriores avisa y no empieza nada", async () => {
  const numero = numeroNuevo();

  const respuesta = await responderMensaje("repetir pedido", numero);
  const despues = await responderMensaje("hola", numero);

  assert.strictEqual(respuesta.comando, "repetir pedido");
  assert.ok(respuesta.texto.includes("Todavía no tenés un pedido confirmado"));
  assert.strictEqual(despues.texto, listaDeComandos(numero));
});

test("repetir pedido arma el último pedido confirmado y se puede confirmar", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const numero = numeroNuevo();
  await confirmarPedido(numero, `2 ${pan.nombre}`, torta.nombre);

  const respuesta = await responderMensaje("Repetir pedido", numero);
  await responderMensaje("eso es todo", numero);
  const confirmado = await responderMensaje("si", numero);

  assert.ok(respuesta.texto.includes("Repetimos tu último pedido"));
  assert.ok(respuesta.texto.includes(`${pan.nombre} x2: $ 20`), respuesta.texto);
  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 45"), respuesta.texto);
  assert.strictEqual(confirmado.comando, "pedido: confirmado");
  assert.strictEqual(confirmado.pedidoConfirmado?.total, 45);
});

test("al repetir se pueden agregar productos y cancelar sin perder el último confirmado", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await confirmarPedido(numero, pan.nombre);

  await responderMensaje("repetir pedido", numero);
  const agregado = await responderMensaje(`3 ${pan.nombre}`, numero);
  await responderMensaje("listo", numero);
  await responderMensaje("cancelar", numero);
  const otraVez = await responderMensaje("repetir pedido", numero);

  assert.ok(agregado.texto.includes(`${pan.nombre} x4: $ 40`), agregado.texto);
  assert.ok(otraVez.texto.includes(`${pan.nombre} x1: $ 10`), otraVez.texto);
});

test("repetir pedido usa los precios de hoy y saca los productos que ya no se venden", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const numero = numeroNuevo();
  await confirmarPedido(numero, pan.nombre, torta.nombre);
  await productosRepository.update(pan.id_producto, {
    nombre: pan.nombre,
    descripcion: pan.descripcion,
    peso_masa_pronta: 1750,
    peso_unitario: 123,
    precio_unitario: 12,
    cantidad_por_lata: 20,
  });
  await productosRepository.deactivate(torta.id_producto);

  const respuesta = await responderMensaje("repetir pedido", numero);

  assert.ok(respuesta.texto.includes(`${pan.nombre} x1: $ 12`), respuesta.texto);
  assert.ok(respuesta.texto.includes(`Ya no tenemos: ${torta.nombre}`), respuesta.texto);
  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 12"), respuesta.texto);
});

test("si ningún producto del último pedido sigue en el menú, avisa", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await confirmarPedido(numero, pan.nombre);
  await productosRepository.deactivate(pan.id_producto);

  const respuesta = await responderMensaje("repetir pedido", numero);
  const despues = await responderMensaje("hola", numero);

  assert.ok(respuesta.texto.includes("ya no están en el menú"));
  assert.strictEqual(despues.texto, listaDeComandos(numero));
});

test("el último pedido es de cada número", async (t) => {
  const pan = await crearProducto(t, 10);
  const ana = numeroNuevo();
  await confirmarPedido(ana, pan.nombre);

  const respuesta = await responderMensaje("repetir pedido", numeroNuevo());

  assert.ok(respuesta.texto.includes("Todavía no tenés un pedido confirmado"));
});

// ---------- enlace al login ----------

test("el enlace al login usa WHATSAPP_URL_SITIO y si no FRONT_URL", (t) => {
  const anteriores = { sitio: process.env.WHATSAPP_URL_SITIO, front: process.env.FRONT_URL };
  t.after(() => {
    process.env.WHATSAPP_URL_SITIO = anteriores.sitio ?? "";
    process.env.FRONT_URL = anteriores.front;
  });

  process.env.WHATSAPP_URL_SITIO = "http://localtest.me:3000/whatsapp/";
  assert.strictEqual(urlLogin(), "http://localtest.me:3000/whatsapp/login");

  process.env.WHATSAPP_URL_SITIO = "";
  process.env.FRONT_URL = "https://pancomido.example";
  assert.strictEqual(urlLogin(), "https://pancomido.example/login");

  delete process.env.FRONT_URL;
  assert.strictEqual(urlLogin(), "https://localhost:4200/login");
});

test("telefonoLocal cambia el 598 de WhatsApp por el 0", () => {
  assert.strictEqual(telefonoLocal("59892474090"), "092474090");
  assert.strictEqual(telefonoLocal("+598 92 474 090"), "092474090");
  assert.strictEqual(telefonoLocal("5491123456789"), null);
  assert.strictEqual(telefonoLocal("5989247409"), null);
  assert.strictEqual(telefonoLocal(""), null);
});

test("el enlace al login lleva el teléfono de quien escribe", (t) => {
  const anterior = process.env.WHATSAPP_URL_SITIO;
  t.after(() => {
    process.env.WHATSAPP_URL_SITIO = anterior ?? "";
  });
  process.env.WHATSAPP_URL_SITIO = "http://localtest.me:3000/whatsapp";

  assert.strictEqual(urlLogin("59892474090"), "http://localtest.me:3000/whatsapp/login?telefono=092474090");
  assert.strictEqual(urlLogin("5491123456789"), "http://localtest.me:3000/whatsapp/login");
});

test("la lista de comandos manda el enlace con el teléfono del cliente", async () => {
  const respuesta = await responderMensaje("hola", "59892474090");

  assert.ok(respuesta.texto.includes("/login?telefono=092474090"), respuesta.texto);
});

// ---------- mensajes largos ----------

test("un texto largo se divide entre líneas sin pasar el máximo de WhatsApp", () => {
  const texto = Array.from({ length: 300 }, (_, i) => `• producto número ${i} con un nombre bastante largo`).join("\n");

  const partes = dividirEnMensajes(texto);

  assert.ok(partes.length > 1);
  for (const parte of partes) assert.ok(parte.length <= MAXIMO_CARACTERES);
  assert.strictEqual(partes.join("\n"), texto);
});

test("una sola línea más larga que el máximo se corta a la fuerza", () => {
  assert.deepStrictEqual(dividirEnMensajes("a".repeat(25), 10), ["a".repeat(10), "a".repeat(10), "a".repeat(5)]);
});
