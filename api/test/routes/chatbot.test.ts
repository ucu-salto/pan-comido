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
  buscarCliente,
  buscarComando,
  buscarProducto,
  fechaHoy,
  dividirEnMensajes,
  leerPedido,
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
const { pedidosRepository } = await import("../../src/repositories/pedidos-repository.ts");
const { clientesRepository } = await import("../../src/repositories/cliente-repo.ts");
const { usuariosRepository } = await import("../../src/repositories/usuarios-repo.ts");
const { myPool } = await import("../../src/db/database.ts");

// Nombre al azar solo con letras (los números se leerían como cantidad)
function letrasAlAzar(): string {
  return Array.from(randomBytes(10), (b) => String.fromCharCode(97 + (b % 26))).join("");
}

type Contexto = { after: (fn: () => Promise<void> | void) => void };

// Producto de prueba con nombre único, que se borra al terminar
async function crearProducto(t: Contexto, precio = 10) {
  const nombre = "bizcocho " + letrasAlAzar();
  const producto = await productosRepository.create({
    nombre,
    descripcion: nombre,
    peso_masa_pronta: 1750,
    peso_unitario: 123,
    precio_unitario: precio,
    cantidad_por_lata: 20,
  });
  t.after(async () => {
    // Los pedidos que guardó el bot y la producción de hoy lo usan
    await myPool.query("DELETE FROM pedido_productos WHERE id_producto = $1", [producto.id_producto]);
    await myPool.query("DELETE FROM produccion_productos WHERE id_producto = $1", [producto.id_producto]);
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

  assert.ok(respuesta.comando?.startsWith("pedido: confirmado"), respuesta.comando ?? "");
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

test("cancelar mientras se arma el pedido cancela sin preguntar", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();
  await responderMensaje(`2 ${pan.nombre}`, numero);

  const respuesta = await responderMensaje("Cancelar", numero);
  const despues = await responderMensaje("hola", numero);

  assert.strictEqual(respuesta.comando, "pedido: cancelado");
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
  await responderMensaje(`3 ${pan.nombre}`, numero);
  _envejecerSesion(numero, MINUTOS_SIN_RESPUESTA + 1);

  // Empieza un pedido nuevo: no suma los 3 del pedido viejo
  const respuesta = await responderMensaje(`2 ${pan.nombre}`, numero);

  assert.ok(respuesta.texto.includes("Recibimos tu pedido"), respuesta.texto);
  assert.ok(respuesta.texto.includes(`${pan.nombre} x2: $ 20`), respuesta.texto);
});

test("los pedidos de dos clientes no se mezclan", async (t) => {
  const pan = await crearProducto(t, 10);
  const ana = numeroNuevo();
  const beto = numeroNuevo();
  await responderMensaje("pedido", ana);
  await responderMensaje(`5 ${pan.nombre}`, ana);

  const respuestaBeto = await responderMensaje(pan.nombre, beto);
  const respuestaAna = await responderMensaje(pan.nombre, ana);

  assert.ok(respuestaBeto.texto.includes(`${pan.nombre} x1: $ 10`), respuestaBeto.texto);
  assert.ok(respuestaAna.texto.includes(`${pan.nombre} x6`), respuestaAna.texto);
});

// ---------- cantidades ----------

test("entiende la cantidad escrita de varias formas", async (t) => {
  const pan = await crearProducto(t);
  const nombre = pan.nombre;
  const casos: [string, number][] = [
    [`dos ${nombre}`, 2],
    [`una docena de ${nombre}`, 12],
    [`2 docenas ${nombre}`, 24],
    [`media docena de ${nombre}`, 6],
    [`10 de ${nombre}`, 10],
    [`${nombre} x 3`, 3],
    [`${nombre} x3`, 3],
    [`${nombre}: 4`, 4],
    [`${nombre} 5 unidades`, 5],
    [`y 2 ${nombre}`, 2],
    [`quiero 7 ${nombre}`, 7],
  ];
  for (const [texto, cantidad] of casos) {
    const encontrado = await buscarProducto(texto);
    assert.strictEqual(encontrado?.cantidad, cantidad, texto);
    assert.strictEqual(encontrado?.item.id_producto, pan.id_producto, texto);
  }
});

test("un producto con números en el nombre no los toma como cantidad", async (t) => {
  const nombre = "bizcocho " + letrasAlAzar() + " x2";
  const producto = await productosRepository.create({
    nombre,
    descripcion: nombre,
    peso_masa_pronta: 1750,
    peso_unitario: 123,
    precio_unitario: 35,
    cantidad_por_lata: 20,
  });
  t.after(async () => {
    await productosRepository.delete(producto.id_producto);
  });

  assert.strictEqual((await buscarProducto(nombre))?.cantidad, 1);
  assert.strictEqual((await buscarProducto(`3 ${nombre}`))?.cantidad, 3);
  assert.strictEqual((await buscarProducto(`${nombre} x4`))?.cantidad, 4);
});

// ---------- pedido en un solo mensaje ----------

test("lee un pedido con saludo y un producto por renglón", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);

  const { encontrados, noEncontrados } = await leerPedido(
    `Hola, buenas tardes!\n3 ${pan.nombre}s\n${torta.nombre} x2\nbollo raro\ngracias`,
  );

  assert.deepStrictEqual(
    encontrados.map((e) => [e.item.id_producto, e.cantidad]),
    [
      [pan.id_producto, 3],
      [torta.id_producto, 2],
    ],
  );
  assert.deepStrictEqual(noEncontrados, ["bollo raro"]);
});

test("también separa productos con coma en el mismo renglón", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);

  const { encontrados } = await leerPedido(`2 ${pan.nombre}, 1 ${torta.nombre}`);

  assert.strictEqual(encontrados.length, 2);
});

test("un mensaje con productos arranca el pedido sin escribir pedido", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const numero = numeroNuevo();
  const [, mes, dia] = fechaHoy().split("-");

  const respuesta = await responderMensaje(
    `hola buenas noches\n4 ${pan.nombre}\n1 ${torta.nombre}\nchipá`,
    numero,
  );

  assert.ok(respuesta.comando?.startsWith("pedido: recibió"), respuesta.comando ?? "");
  assert.ok(respuesta.texto.includes(`Recibimos tu pedido para hoy (${dia}/${mes})`), respuesta.texto);
  assert.ok(respuesta.texto.includes(`${pan.nombre} x4: $ 40`), respuesta.texto);
  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 65"), respuesta.texto);
  assert.ok(respuesta.texto.includes('No encontré en el menú: "chipá"'), respuesta.texto);

  // Sigue el flujo de siempre: listo -> confirmación -> si
  await responderMensaje("listo", numero);
  const confirmado = await responderMensaje("si", numero);
  assert.strictEqual(confirmado.pedidoConfirmado?.total, 65);
});

test("dentro de un pedido, un mensaje con varios renglones suma todo", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const numero = numeroNuevo();
  await responderMensaje("pedido", numero);

  const respuesta = await responderMensaje(`2 ${pan.nombre}\n2 ${torta.nombre}`, numero);

  assert.ok(respuesta.texto.includes("Precio total del pedido:* $ 70"), respuesta.texto);
});

test("un saludo solo no arranca un pedido", async () => {
  const numero = numeroNuevo();

  const respuesta = await responderMensaje("Hola, buenas tardes", numero);

  assert.strictEqual(respuesta.texto, listaDeComandos(numero));
});

test("la fecha de hoy es la de Uruguay, no la del servidor", () => {
  // 02:00 UTC del 18 son las 23:00 del 17 en Montevideo
  assert.strictEqual(fechaHoy(new Date("2026-12-18T02:00:00Z")), "2026-12-17");
  assert.strictEqual(fechaHoy(new Date("2026-12-18T03:30:00Z")), "2026-12-18");
});

// ---------- clientes registrados ----------

// Cliente con un celular uruguayo (como se guarda en la base: 09...), la
// producción de hoy abierta y los productos en esa producción.
async function prepararCliente(t: Contexto, ...productos: { id_producto: number }[]) {
  const aleatorio = randomBytes(8).toString("hex");
  const celular = "09" + String(Math.floor(Math.random() * 1e7)).padStart(7, "0");
  const nombre = "Cliente " + aleatorio;
  const cliente = await clientesRepository.create({
    username: aleatorio.slice(0, 20),
    nombre,
    email: aleatorio + "@test.com",
    telefono: celular,
  });
  t.after(async () => {
    await myPool.query(
      "DELETE FROM pedido_productos WHERE id_pedido IN (SELECT id_pedido FROM pedidos WHERE id_cliente = $1)",
      [cliente.id_cliente],
    );
    await myPool.query("DELETE FROM pedidos WHERE id_cliente = $1", [cliente.id_cliente]);
    await myPool.query("DELETE FROM clientes WHERE id_cliente = $1", [cliente.id_cliente]);
    await usuariosRepository.delete(cliente.id_cliente);
  });

  let produccion = await myPool.query<{ id_produccion: number }>(
    "SELECT id_produccion FROM produccion WHERE fecha = $1 AND abierta",
    [fechaHoy()],
  );
  if (!produccion.rows[0]) {
    produccion = await myPool.query<{ id_produccion: number }>(
      "INSERT INTO produccion (fecha) VALUES ($1) RETURNING id_produccion",
      [fechaHoy()],
    );
  }
  for (const p of productos) {
    await myPool.query(
      "INSERT INTO produccion_productos (id_produccion, id_producto) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [produccion.rows[0].id_produccion, p.id_producto],
    );
  }
  return {
    id_cliente: cliente.id_cliente,
    nombre,
    // Así lo manda WhatsApp: 598 y el celular sin el 0
    numero: "598" + celular.slice(1),
  };
}

test("buscarCliente encuentra al cliente con el número que manda WhatsApp", async (t) => {
  const cliente = await prepararCliente(t);

  assert.strictEqual((await buscarCliente(cliente.numero))?.id_cliente, cliente.id_cliente);
  assert.strictEqual(await buscarCliente(numeroNuevo()), null);
  assert.strictEqual(await buscarCliente(""), null);
});

test("buscarCliente no devuelve clientes desactivados", async (t) => {
  const cliente = await prepararCliente(t);
  await clientesRepository.delete(cliente.id_cliente);

  assert.strictEqual(await buscarCliente(cliente.numero), null);
});

test("el pedido de un cliente registrado se guarda a su nombre para hoy", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const cliente = await prepararCliente(t, pan, torta);

  await responderMensaje(`hola\n3 ${pan.nombre}\n${torta.nombre}`, cliente.numero);
  await responderMensaje("listo", cliente.numero);
  const respuesta = await responderMensaje("si", cliente.numero);

  const id_pedido = respuesta.pedidoConfirmado?.id_pedido;
  assert.ok(id_pedido, respuesta.texto);
  assert.strictEqual(respuesta.pedidoConfirmado?.id_cliente, cliente.id_cliente);
  assert.strictEqual(respuesta.pedidoConfirmado?.fecha_entrega, fechaHoy());
  assert.strictEqual(respuesta.pedidoConfirmado?.total, 55);
  assert.ok(respuesta.texto.includes(`Pedido #${id_pedido} confirmado para hoy`), respuesta.texto);
  assert.ok(respuesta.texto.includes(cliente.nombre), respuesta.texto);
  assert.ok(respuesta.texto.includes("/login?telefono=0"), respuesta.texto);

  // Aparece en los pedidos del cliente (lo que ve en su cuenta)
  const pedidos = await pedidosRepository.getByIdCliente(cliente.id_cliente);
  assert.strictEqual(pedidos.length, 1);
  assert.strictEqual(pedidos[0].id_pedido, id_pedido);
  assert.strictEqual(pedidos[0].importe, 55);
  assert.strictEqual(pedidos[0].notas, "Pedido por WhatsApp");
  assert.strictEqual(pedidos[0].estado, "INGRESADO");
  assert.deepStrictEqual(
    pedidos[0].productos.map((p) => [p.id_producto, p.cantidad]).sort((a, b) => a[0] - b[0]),
    [
      [pan.id_producto, 3],
      [torta.id_producto, 1],
    ],
  );
  const { rows } = await myPool.query<{ fecha: string }>(
    "SELECT fecha_entrega::date::text AS fecha FROM pedidos WHERE id_pedido = $1",
    [id_pedido],
  );
  assert.strictEqual(rows[0].fecha, fechaHoy());
});

test("un número sin cuenta confirma el pedido pero no lo guarda", async (t) => {
  const pan = await crearProducto(t, 10);
  const numero = numeroNuevo();

  await responderMensaje(`2 ${pan.nombre}`, numero);
  await responderMensaje("listo", numero);
  const respuesta = await responderMensaje("si", numero);

  assert.strictEqual(respuesta.pedidoConfirmado?.id_pedido, undefined);
  assert.ok(respuesta.texto.includes("no está registrado como cliente"), respuesta.texto);
});

test("si la base no acepta el pedido, avisa al cliente", async (t) => {
  // El producto no está en la producción de hoy
  const pan = await crearProducto(t, 10);
  const cliente = await prepararCliente(t);

  await responderMensaje(pan.nombre, cliente.numero);
  await responderMensaje("listo", cliente.numero);
  const respuesta = await responderMensaje("si", cliente.numero);

  assert.ok(respuesta.comando?.startsWith("pedido: no se pudo guardar"), respuesta.comando ?? "");
  assert.ok(respuesta.texto.includes("No pudimos registrar tu pedido"), respuesta.texto);
  assert.strictEqual(respuesta.pedidoConfirmado, undefined);
  assert.strictEqual((await pedidosRepository.getByIdCliente(cliente.id_cliente)).length, 0);
});

test("repetir pedido de un cliente registrado usa su último pedido de la base", async (t) => {
  const pan = await crearProducto(t, 10);
  const torta = await crearProducto(t, 25);
  const cliente = await prepararCliente(t, pan, torta);
  // Pedido hecho en el sitio, no por WhatsApp
  await pedidosRepository.create({
    id_cliente: cliente.id_cliente,
    fecha_entrega: fechaHoy(),
    productos: [
      { id_producto: pan.id_producto, cantidad: 4 },
      { id_producto: torta.id_producto, cantidad: 2 },
    ],
  });

  const respuesta = await responderMensaje("repetir pedido", cliente.numero);

  assert.ok(respuesta.texto.includes(`${pan.nombre} x4: $ 40`), respuesta.texto);
  assert.ok(respuesta.texto.includes(`${torta.nombre} x2: $ 50`), respuesta.texto);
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
  assert.ok(confirmado.comando?.startsWith("pedido: confirmado"), confirmado.comando ?? "");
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
