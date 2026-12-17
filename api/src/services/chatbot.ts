// Chatbot de WhatsApp: decide qué responder a cada mensaje.
// No sabe nada de WhatsApp ni de Fastify: recibe el texto y el número de quien
// escribe, y devuelve la respuesta. La ruta del webhook (routes/whatsapp) es la
// que recibe y envía.
//
// Comandos:
// - precios (o menú): el menú con el precio de cada producto.
// - repetir pedido: arma un pedido igual al último.
// - pedido (o "ingresar pedido"): arranca la secuencia para armar un pedido.
// - cualquier otra cosa: la lista de comandos, con el enlace al sitio.
//
// Además, si el mensaje trae productos (como los clientes mandan el pedido:
// "hola, buenas tardes" y un producto con su cantidad por renglón), arranca
// el pedido directamente con esos productos.
//
// Los pedidos por WhatsApp son siempre para el día en que se hacen. Si el
// número es de un cliente registrado, el pedido confirmado se guarda en la
// tabla pedidos a su nombre (y lo ve en su cuenta).
//
// Para agregar un comando nuevo, sumá un objeto a la lista "comandos":
// la lista de ayuda se arma sola con las palabras y la descripción.

import { myPool } from "../db/database.ts";
import { pedidosRepository } from "../repositories/pedidos-repository.ts";
import { productosRepository } from "../repositories/productos-repository.ts";

export type Comando = {
  // Palabras que lo activan, ya normalizadas (minúscula y sin tildes).
  // La primera es la que aparece en la lista de comandos.
  palabras: string[];
  // Nombre para la lista y la consola, si no es la primera palabra
  nombre?: string;
  // Lo que aparece en la lista de comandos
  descripcion: string;
  responder: (numero: string) => Promise<string>;
};

export type ItemPedido = {
  id_producto: number;
  nombre: string;
  precio_unitario: number;
  cantidad: number;
};

export type Respuesta = {
  // Qué hizo el bot (para la consola), o null si mandó la lista de comandos
  comando: string | null;
  texto: string;
  // Solo cuando el cliente confirmó un pedido
  pedidoConfirmado?: {
    items: ItemPedido[];
    total: number;
    // Solo si el número es de un cliente registrado y se guardó en la base
    id_pedido?: number;
    id_cliente?: number;
    fecha_entrega?: string;
  };
};

// ---------- utilidades ----------

// Precio con formato uruguayo: 1234.5 -> "$ 1.234,5".
// PostgreSQL devuelve los NUMERIC como texto, por eso el Number().
export function formatearPrecio(precio: number | string): string {
  return `$ ${Number(precio).toLocaleString("es-UY")}`;
}

// Enlace a la pantalla de login que manda el bot: WHATSAPP_URL_SITIO + "/login".
// WhatsApp no convierte "localhost" en enlace (no es un dominio), por eso:
// - Probando en la compu: WHATSAPP_URL_SITIO=http://localtest.me:3000/whatsapp
//   (localtest.me apunta a 127.0.0.1) -> la API redirige a FRONT_URL/login.
// - Con el sitio publicado: WHATSAPP_URL_SITIO=https://<dominio-del-frontend>.
// Si no está, usa FRONT_URL (que WhatsApp no muestra como enlace si es localhost).
// WhatsApp manda el número con el código de país: "59892474090".
// El login lo espera como se escribe en Uruguay: "092474090".
// Si no es un número uruguayo (598 + 8 dígitos), devuelve null.
export function telefonoLocal(numero: string): string | null {
  const m = /^598(\d{8})$/.exec(numero.replace(/\D/g, ""));
  return m ? `0${m[1]}` : null;
}

// Enlace al login. Con el número de quien escribe, agrega ?telefono=09...
// para que el login lo pueda mostrar ya cargado.
export function urlLogin(numero = ""): string {
  const sitio =
    process.env.WHATSAPP_URL_SITIO ||
    process.env.FRONT_URL ||
    "https://localhost:4200";
  const telefono = telefonoLocal(numero);
  return `${sitio.replace(/\/+$/, "")}/login${telefono ? `?telefono=${telefono}` : ""}`;
}

// Los pedidos por WhatsApp son para el mismo día. La fecha es la de Uruguay
// (no la del servidor, que puede estar en UTC): "2026-12-17".
export const ZONA_HORARIA = "America/Montevideo";

export function fechaHoy(fecha = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(
    fecha,
  );
}

// "2026-12-17" -> "17/12"
function fechaCorta(fecha: string): string {
  const [, mes, dia] = fecha.split("-");
  return `${dia}/${mes}`;
}

// "¿Tienen MENÚ?" -> "tienen menu": minúsculas, sin tildes y sin signos
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// "catalanes" -> "catalan", "tortugas" -> "tortuga": así el cliente puede
// escribir el producto en plural.
function singular(palabra: string): string {
  if (palabra.length > 4 && /[lnrdzj]es$/.test(palabra))
    return palabra.slice(0, -2);
  if (palabra.length > 3 && palabra.endsWith("s")) return palabra.slice(0, -1);
  return palabra;
}

function clave(texto: string): string {
  return normalizar(texto).split(" ").map(singular).join(" ");
}

async function productosActivos() {
  const productos = await productosRepository.getAll();
  return productos.filter(
    (p) =>
      p.activo &&
      !/\b(?:producto|pan) de prueba\b/i.test(p.descripcion ?? "") &&
      !/^(?:producto [12] )?[a-f0-9]{16,}$/i.test(p.nombre.trim()),
  );
}

// ---------- precios ----------

async function textoPrecios(): Promise<string> {
  const productos = await productosActivos();
  if (productos.length === 0)
    return "Por ahora no tenemos productos disponibles.";
  const lineas = productos.map(
    (p) =>
      `• ${p.descripcion || p.nombre} (${p.peso_unitario} g): ${formatearPrecio(p.precio_unitario)}`,
  );
  return ["🥖 *Menú y precios por unidad*", "", ...lineas].join("\n");
}

// ---------- pedido ----------

type ProductoActivo = Awaited<ReturnType<typeof productosActivos>>[number];
type ProductoEncontrado = {
  item: Omit<ItemPedido, "cantidad">;
  cantidad: number;
};

// Cantidades escritas con letras: "dos tortugas", "una docena de vienitas"
// prettier-ignore
const NUMEROS: Record<string, number> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6,
  siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15,
  veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50,
};

// Palabras de relleno al principio del renglón: "y 2 vienitas",
// "quiero 3 tortugas", "también un catalán"
// prettier-ignore
const RELLENO = new Set([
  "y", "e", "tambien", "mas", "ademas", "quiero", "queria", "quisiera",
  "necesito", "dame", "mandame", "porfa",
]);

// Lee la cantidad del principio: "3", "tres", "una docena", "media docena",
// seguida o no de "de" ("2 docenas de tortugas"). Devuelve cuántas palabras usó.
function cantidadAdelante(palabras: string[]): [number, number] | null {
  let cantidad: number | null = null;
  let usadas = 0;
  if (palabras[0] === "media" && /^docenas?$/.test(palabras[1] ?? "")) {
    cantidad = 6;
    usadas = 2;
  } else if (/^\d+$/.test(palabras[0] ?? "")) {
    cantidad = Number(palabras[0]);
    usadas = 1;
  } else if (palabras[0] in NUMEROS) {
    cantidad = NUMEROS[palabras[0]];
    usadas = 1;
  }
  if (cantidad === null) return null;
  if (usadas === 1 && /^docenas?$/.test(palabras[1] ?? "")) {
    cantidad *= 12;
    usadas = 2;
  }
  if (palabras[usadas] === "de") usadas += 1;
  return [cantidad, usadas];
}

// Lee la cantidad del final: "tortugas x 3", "tortugas x3", "tortugas: 3",
// "tortugas 3 unidades". Devuelve cuántas palabras usó.
function cantidadAtras(palabras: string[]): [number, number] | null {
  let fin = palabras.length;
  if (/^(?:u|un|unid|unidad|unidades)$/.test(palabras[fin - 1] ?? "")) fin -= 1;
  const ultima = palabras[fin - 1] ?? "";
  let m = /^x?(\d+)$/.exec(ultima);
  if (m && ultima.startsWith("x"))
    return [Number(m[1]), palabras.length - fin + 1];
  if (m && palabras[fin - 2] === "x")
    return [Number(m[1]), palabras.length - fin + 2];
  m = /^(\d+)(?:u)?$/.exec(ultima);
  if (m) return [Number(m[1]), palabras.length - fin + 1];
  return null;
}

function productoPorNombre(
  palabras: string[],
  productos: ProductoActivo[],
): ProductoActivo | null {
  const buscado = palabras.map(singular).join(" ");
  if (!buscado) return null;
  return (
    productos.find(
      (p) =>
        clave(p.nombre) === buscado || clave(p.descripcion ?? "") === buscado,
    ) ?? null
  );
}

// Busca un producto en un renglón. Acepta la cantidad adelante ("3 catalán",
// "dos vienitas", "una docena de tortugas") o atrás ("tortugas x 3"), y el
// nombre en singular o plural, como figura en el menú ("catalán con sésamo" o
// "catalán c/sésamo"). Si no hay cantidad, es 1.
export async function buscarProducto(
  texto: string,
  productos?: ProductoActivo[],
): Promise<ProductoEncontrado | null> {
  const lista = productos ?? (await productosActivos());
  let palabras = normalizar(texto).split(" ").filter(Boolean);
  while (palabras.length > 1 && RELLENO.has(palabras[0]))
    palabras = palabras.slice(1);

  const intentos: [number, string[]][] = [];
  const adelante = cantidadAdelante(palabras);
  if (adelante) intentos.push([adelante[0], palabras.slice(adelante[1])]);
  // Sin cantidad: también puede ser un nombre con números ("bauru x2")
  intentos.push([1, palabras]);
  const atras = cantidadAtras(palabras);
  if (atras) intentos.push([atras[0], palabras.slice(0, -atras[1])]);

  for (const [cantidad, nombre] of intentos) {
    if (cantidad < 1 || cantidad > 999) continue;
    const p = productoPorNombre(nombre, lista);
    if (p) {
      return {
        item: {
          id_producto: p.id_producto,
          nombre: p.descripcion || p.nombre,
          precio_unitario: Number(p.precio_unitario),
        },
        cantidad,
      };
    }
  }
  return null;
}

// Saludos y frases de cortesía que vienen en el mismo mensaje que el pedido
// ("hola, buenas tardes", "gracias!", "te paso el pedido"): no son productos,
// pero tampoco hay que avisarle al cliente que no los encontramos.
// prettier-ignore
const CORTESIA = new Set([
  "hola", "holi", "buenas", "buenos", "buen", "dia", "dias", "tarde", "tardes",
  "noche", "noches", "gracias", "saludos", "saludo", "favor", "porfa", "pedido",
  "pedir", "encargo", "abrazo", "beso", "besos", "slds",
]);

function esCortesia(renglon: string): boolean {
  const palabras = normalizar(renglon).split(" ");
  return !/\d/.test(renglon) && palabras.some((p) => CORTESIA.has(p));
}

// Lee un mensaje entero: un producto por renglón (o separados por coma).
// Devuelve los productos encontrados y los renglones que no se entendieron
// (sin contar los saludos).
export async function leerPedido(texto: string): Promise<{
  encontrados: ProductoEncontrado[];
  noEncontrados: string[];
}> {
  const productos = await productosActivos();
  const encontrados: ProductoEncontrado[] = [];
  const noEncontrados: string[] = [];
  for (const renglon of texto.split(/[\n,;]+/)) {
    if (!normalizar(renglon)) continue;
    const encontrado = await buscarProducto(renglon, productos);
    if (encontrado) encontrados.push(encontrado);
    else if (!esCortesia(renglon)) noEncontrados.push(renglon.trim());
  }
  return { encontrados, noEncontrados };
}

function agregarAlPedido(items: ItemPedido[], nuevos: ProductoEncontrado[]) {
  for (const { item, cantidad } of nuevos) {
    const existente = items.find((i) => i.id_producto === item.id_producto);
    if (existente) existente.cantidad += cantidad;
    else items.push({ ...item, cantidad });
  }
}

function avisoNoEncontrados(noEncontrados: string[]): string[] {
  if (noEncontrados.length === 0) return [];
  return [
    "",
    `⚠️ No encontré en el menú: ${noEncontrados.map((r) => `"${r}"`).join(", ")}. Si era un producto, mandalo de nuevo como figura en *precios*.`,
  ];
}

export function totalPedido(items: ItemPedido[]): number {
  return items.reduce((total, i) => total + i.precio_unitario * i.cantidad, 0);
}

export function textoPedido(items: ItemPedido[]): string {
  const lineas = items.map(
    (i) =>
      `• ${i.nombre} x${i.cantidad}: ${formatearPrecio(i.precio_unitario * i.cantidad)}`,
  );
  return [
    "🧾 *Pedido actual*",
    ...lineas,
    `*Precio total del pedido:* ${formatearPrecio(totalPedido(items))}`,
  ].join("\n");
}

export const TEXTO_CONFIRMACION = [
  "El último mensaje no se ha encontrado en la lista de productos, el bot interpreta que querés terminar el pedido.",
  "Respondé *si* en ese caso.",
  "Respondé *no* para que el pedido siga su curso.",
  "Respondé *cancelar* para cancelar el pedido.",
].join("\n");

// Pedidos en curso, uno por número de WhatsApp. Se guardan en memoria: si se
// reinicia la API, los pedidos a medio armar se pierden.
type Sesion = {
  estado: "agregando" | "confirmando";
  items: ItemPedido[];
  ultimoMensaje: number;
};
const sesiones = new Map<string, Sesion>();

// Último pedido confirmado de cada número, para "repetir pedido".
// También en memoria: si se reinicia la API, se pierde.
const ultimosPedidos = new Map<string, ItemPedido[]>();

// Si el cliente deja un pedido a medias, se descarta después de este tiempo
export const MINUTOS_SIN_RESPUESTA = 30;

function sesionActiva(numero: string): Sesion | undefined {
  const sesion = sesiones.get(numero);
  if (
    sesion &&
    Date.now() - sesion.ultimoMensaje > MINUTOS_SIN_RESPUESTA * 60_000
  ) {
    sesiones.delete(numero);
    return undefined;
  }
  return sesion;
}

// Solo para los tests: simula que pasó el tiempo desde el último mensaje
export function _envejecerSesion(numero: string, minutos: number): void {
  const sesion = sesiones.get(numero);
  if (sesion) sesion.ultimoMensaje -= minutos * 60_000;
}

const TEXTO_SEGUIR = "Podés mandar más productos. Si ya está, escribí *listo*.";

// "2 x catalán, 1 x vienita" (para la consola)
function describir(encontrados: ProductoEncontrado[]): string {
  return encontrados.map((e) => `${e.cantidad} x ${e.item.nombre}`).join(", ");
}

// ---------- clientes registrados ----------

// Busca el cliente activo con ese número. En la base el teléfono está como se
// escribe en Uruguay ("092474090") y WhatsApp lo manda con el 598
// ("59892474090"): se comparan solo los dígitos, en cualquiera de los dos.
export async function buscarCliente(
  numero: string,
): Promise<{ id_cliente: number; nombre: string } | null> {
  const digitos = numero.replace(/\D/g, "");
  if (!digitos) return null;
  const variantes = [digitos];
  const local = telefonoLocal(digitos);
  if (local) variantes.push(local);
  const { rows } = await myPool.query<{ id_cliente: number; nombre: string }>(
    `SELECT c.id_cliente, u.nombre
       FROM clientes c
       JOIN usuarios u ON u.id_usuario = c.id_cliente
      WHERE regexp_replace(c.telefono, '\\D', '', 'g') = ANY($1)
        AND u.activo
      ORDER BY c.id_cliente
      LIMIT 1`,
    [variantes],
  );
  return rows[0] ?? null;
}

// Productos del último pedido (no cancelado) que el cliente tiene en la base
async function ultimoPedidoGuardado(
  id_cliente: number,
): Promise<{ id_producto: number; cantidad: number }[]> {
  const { rows } = await myPool.query<{
    id_producto: number;
    cantidad: number;
  }>(
    `SELECT pp.id_producto, pp.cantidad
       FROM pedido_productos pp
      WHERE pp.id_pedido = (
        SELECT id_pedido FROM pedidos
         WHERE id_cliente = $1 AND estado <> 'CANCELADO'
         ORDER BY fecha_creacion DESC, id_pedido DESC
         LIMIT 1)
      ORDER BY pp.id_producto`,
    [id_cliente],
  );
  return rows;
}

// Mensajes para el cliente cuando la base no acepta el pedido
function motivoRechazo(err: unknown): string | null {
  const { code, status, message } = err as {
    code?: string;
    status?: number;
    message?: string;
  };
  // P0001: el trigger no encontró una producción abierta para hoy
  if (code === "P0001") {
    return "La producción de hoy ya empezó (o no hay producción para hoy), así que no podemos sumar pedidos para hoy.";
  }
  // 400 de pedidosRepository: un producto que no está en la producción de hoy
  if (status === 400) {
    return `Uno de los productos no se está haciendo hoy (${message}).`;
  }
  return null;
}

// Pedido confirmado. Si el número es de un cliente registrado, se guarda en la
// base a su nombre, con entrega hoy. Si no, queda solo en la consola.
async function confirmarPedido(
  numero: string,
  items: ItemPedido[],
): Promise<Respuesta> {
  const fecha = fechaHoy();
  const cliente = await buscarCliente(numero);

  if (!cliente) {
    ultimosPedidos.set(
      numero,
      items.map((i) => ({ ...i })),
    );
    return {
      comando: "pedido: confirmado (número sin cuenta, no se guardó)",
      texto: [
        `✅ *¡Pedido confirmado para hoy (${fechaCorta(fecha)})!*`,
        "",
        textoPedido(items),
        "",
        "Gracias por tu compra. Nos vamos a comunicar con vos para coordinar la entrega.",
        "",
        "ℹ️ Este número no está registrado como cliente, así que el pedido no queda guardado en una cuenta.",
      ].join("\n"),
      pedidoConfirmado: { items, total: totalPedido(items) },
    };
  }

  try {
    const pedido = await pedidosRepository.create({
      id_cliente: cliente.id_cliente,
      fecha_entrega: fecha,
      notas: "Pedido por WhatsApp",
      productos: items.map((i) => ({
        id_producto: i.id_producto,
        cantidad: i.cantidad,
      })),
    });
    ultimosPedidos.set(
      numero,
      items.map((i) => ({ ...i })),
    );
    return {
      comando: `pedido: confirmado y guardado (#${pedido.id_pedido})`,
      texto: [
        `✅ *¡Pedido #${pedido.id_pedido} confirmado para hoy (${fechaCorta(fecha)})!*`,
        "",
        textoPedido(items),
        "",
        `Gracias, ${cliente.nombre}. Lo podés ver en tu cuenta: ${urlLogin(numero)}`,
      ].join("\n"),
      pedidoConfirmado: {
        items,
        total: pedido.importe,
        id_pedido: pedido.id_pedido,
        id_cliente: cliente.id_cliente,
        fecha_entrega: fecha,
      },
    };
  } catch (err) {
    const motivo = motivoRechazo(err);
    if (!motivo) throw err;
    return {
      comando: `pedido: no se pudo guardar (${(err as Error).message})`,
      texto: [
        "⚠️ *No pudimos registrar tu pedido.*",
        motivo,
        "Escribinos y lo coordinamos.",
      ].join("\n"),
    };
  }
}

function cancelarPedido(numero: string): Respuesta {
  sesiones.delete(numero);
  return {
    comando: "pedido: cancelado",
    texto: "❌ Pedido cancelado. Escribí *pedido* cuando quieras empezar otro.",
  };
}

async function continuarPedido(
  numero: string,
  sesion: Sesion,
  texto: string,
): Promise<Respuesta> {
  sesion.ultimoMensaje = Date.now();

  if (sesion.estado === "agregando") {
    // "cancelar" no necesita la pregunta de confirmación
    if (normalizar(texto) === "cancelar") return cancelarPedido(numero);

    const { encontrados, noEncontrados } = await leerPedido(texto);
    if (encontrados.length === 0) {
      sesion.estado = "confirmando";
      return {
        comando: "pedido: pregunta si termina",
        texto: TEXTO_CONFIRMACION,
      };
    }

    agregarAlPedido(sesion.items, encontrados);
    return {
      comando: `pedido: agregó ${describir(encontrados)}`,
      texto: [
        textoPedido(sesion.items),
        ...avisoNoEncontrados(noEncontrados),
        "",
        TEXTO_SEGUIR,
      ].join("\n"),
    };
  }

  // estado "confirmando": esperamos si, no o cancelar
  const respuesta = normalizar(texto);

  if (respuesta === "si") {
    sesiones.delete(numero);
    if (sesion.items.length === 0) {
      return {
        comando: "pedido: terminado vacío",
        texto: "Tu pedido no tenía productos, así que no se registró nada.",
      };
    }
    return confirmarPedido(numero, sesion.items);
  }

  if (respuesta === "no") {
    sesion.estado = "agregando";
    return {
      comando: "pedido: sigue",
      texto: [
        "👍 Perfecto, seguimos con tu pedido. Escribí el próximo producto.",
        ...(sesion.items.length > 0 ? ["", textoPedido(sesion.items)] : []),
      ].join("\n"),
    };
  }

  if (respuesta === "cancelar") return cancelarPedido(numero);

  return {
    comando: "pedido: respuesta no válida",
    texto: ["No entendí tu respuesta.", "", TEXTO_CONFIRMACION].join("\n"),
  };
}

// ---------- comandos ----------

// Arma un pedido nuevo con los productos del último pedido confirmado, con
// los precios de hoy. Los productos que ya no se venden se dejan afuera.
async function repetirPedido(numero: string): Promise<string> {
  // Clientes registrados: el último pedido de la base (también los que hizo
  // en el sitio). Si no, el último que confirmó por acá desde que arrancó la API.
  const cliente = await buscarCliente(numero);
  const guardado = cliente
    ? await ultimoPedidoGuardado(cliente.id_cliente)
    : [];
  const anterior: Pick<ItemPedido, "id_producto" | "cantidad" | "nombre">[] =
    guardado.length > 0
      ? guardado.map((g) => ({ ...g, nombre: `producto ${g.id_producto}` }))
      : (ultimosPedidos.get(numero) ?? []);
  if (anterior.length === 0) {
    return "Todavía no tenés un pedido confirmado para repetir. Escribí *pedido* para hacer uno.";
  }

  const activos = await productosActivos();
  const items: ItemPedido[] = [];
  const sinStock: string[] = [];
  for (const i of anterior) {
    const p = activos.find((a) => a.id_producto === i.id_producto);
    if (p) {
      items.push({
        id_producto: i.id_producto,
        cantidad: i.cantidad,
        nombre: p.descripcion || p.nombre,
        precio_unitario: Number(p.precio_unitario),
      });
    } else {
      sinStock.push(i.nombre);
    }
  }
  if (items.length === 0) {
    return "Los productos de tu último pedido ya no están en el menú. Escribí *pedido* para hacer uno nuevo.";
  }

  sesiones.set(numero, {
    estado: "agregando",
    items,
    ultimoMensaje: Date.now(),
  });
  return [
    "🔁 *Repetimos tu último pedido* (con los precios de hoy).",
    ...(sinStock.length > 0
      ? [`⚠️ Ya no tenemos: ${sinStock.join(", ")}.`]
      : []),
    "",
    textoPedido(items),
    "",
    TEXTO_SEGUIR,
  ].join("\n");
}

export const comandos: Comando[] = [
  {
    palabras: ["precios", "precio", "menu"],
    descripcion: "ver el menú con los precios",
    responder: textoPrecios,
  },
  // Va antes de "pedido": "repetir pedido" tiene las dos palabras
  {
    palabras: ["repetir", "repeti"],
    nombre: "repetir pedido",
    descripcion: "volver a pedir lo mismo que la última vez",
    responder: repetirPedido,
  },
  {
    palabras: ["pedido", "pedir"],
    descripcion: "hacer un pedido por acá",
    async responder(numero) {
      sesiones.set(numero, {
        estado: "agregando",
        items: [],
        ultimoMensaje: Date.now(),
      });
      return [
        `🛒 *Empecemos tu pedido para hoy (${fechaCorta(fechaHoy())}).*`,
        "Mandá los productos con su cantidad, *uno por renglón* (en uno o varios mensajes). Por ejemplo:",
        "3 tortugas",
        "2 catalán c/sésamo",
        "1 pan de viena",
        "Cuando termines, escribí *listo*.",
        "",
        await textoPrecios(),
      ].join("\n");
    },
  },
];

// Busca el primer comando cuya palabra aparezca en el mensaje como palabra
// completa: "precios", "¿me pasás el menú?" y "quiero ingresar un pedido" funcionan;
// "preciosa" no.
export function buscarComando(texto: string): Comando | null {
  const palabrasDelMensaje = normalizar(texto).split(" ");
  return (
    comandos.find((c) =>
      c.palabras.some((p) => palabrasDelMensaje.includes(p)),
    ) ?? null
  );
}

export function listaDeComandos(numero = ""): string {
  const lineas = comandos.map(
    (c) => `• *${c.nombre ?? c.palabras[0]}*: ${c.descripcion}`,
  );
  return [
    "👋 ¡Hola! Soy el asistente de Pan Comido.",
    "Escribí una de estas palabras:",
    "",
    ...lineas,
    "",
    "📝 También podés mandar tu pedido directamente: un producto con su cantidad por renglón (es para hoy).",
    "",
    `🔗 O entrá directo al sitio: ${urlLogin(numero)}`,
  ].join("\n");
}

// WhatsApp no acepta textos de más de 4096 caracteres: si la respuesta es más
// larga, la dividimos en varios mensajes, cortando siempre entre líneas.
export const MAXIMO_CARACTERES = 4096;

export function dividirEnMensajes(
  texto: string,
  maximo = MAXIMO_CARACTERES,
): string[] {
  const mensajes: string[] = [];
  let actual = "";
  for (const linea of texto.split("\n")) {
    const candidato = actual ? `${actual}\n${linea}` : linea;
    if (candidato.length <= maximo) {
      actual = candidato;
      continue;
    }
    if (actual) mensajes.push(actual);
    // Una sola línea más larga que el máximo se corta a la fuerza
    let resto = linea;
    while (resto.length > maximo) {
      mensajes.push(resto.slice(0, maximo));
      resto = resto.slice(maximo);
    }
    actual = resto;
  }
  if (actual) mensajes.push(actual);
  return mensajes;
}

// Punto de entrada: "numero" identifica al cliente para recordar su pedido.
export async function responderMensaje(
  texto: string,
  numero = "",
): Promise<Respuesta> {
  const sesion = sesionActiva(numero);
  if (sesion) return continuarPedido(numero, sesion, texto);

  // El cliente mandó el pedido directamente ("hola\n3 tortugas\n2 vienitas")
  const { encontrados, noEncontrados } = await leerPedido(texto);
  if (encontrados.length > 0) {
    const items: ItemPedido[] = [];
    agregarAlPedido(items, encontrados);
    sesiones.set(numero, {
      estado: "agregando",
      items,
      ultimoMensaje: Date.now(),
    });
    return {
      comando: `pedido: recibió ${describir(encontrados)}`,
      texto: [
        `🛒 *Recibimos tu pedido para hoy (${fechaCorta(fechaHoy())}).*`,
        "",
        textoPedido(items),
        ...avisoNoEncontrados(noEncontrados),
        "",
        TEXTO_SEGUIR,
      ].join("\n"),
    };
  }

  const comando = buscarComando(texto);
  if (!comando) return { comando: null, texto: listaDeComandos(numero) };
  return {
    comando: comando.nombre ?? comando.palabras[0],
    texto: await comando.responder(numero),
  };
}
