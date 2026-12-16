// Chatbot de WhatsApp: decide qué responder a cada mensaje.
// No sabe nada de WhatsApp ni de Fastify: recibe el texto y el número de quien
// escribe, y devuelve la respuesta. La ruta del webhook (routes/whatsapp) es la
// que recibe y envía.
//
// Comandos:
// - precios (o menú): el menú con el precio de cada producto.
// - pedido (o "ingresar pedido"): arranca la secuencia para armar un pedido.
// - cualquier otra cosa: la lista de comandos, con el enlace al sitio.
//
// Para agregar un comando nuevo, sumá un objeto a la lista "comandos":
// la lista de ayuda se arma sola con las palabras y la descripción.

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
  pedidoConfirmado?: { items: ItemPedido[]; total: number };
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

// Busca un producto en el mensaje. Acepta la cantidad adelante ("3 catalán",
// "un vienita") y el nombre en singular o plural, como figura en el menú
// ("catalán con sésamo" o "catalán c/sésamo"). Si no hay cantidad, es 1.
export async function buscarProducto(
  texto: string,
): Promise<{ item: Omit<ItemPedido, "cantidad">; cantidad: number } | null> {
  const palabras = normalizar(texto).split(" ").filter(Boolean);
  let cantidad = 1;
  if (palabras.length > 1 && /^\d+$/.test(palabras[0])) {
    cantidad = Number(palabras.shift());
  } else if (
    palabras.length > 1 &&
    ["un", "una", "uno"].includes(palabras[0])
  ) {
    palabras.shift();
  }
  if (cantidad < 1 || cantidad > 999) return null;

  const buscado = palabras.map(singular).join(" ");
  if (!buscado) return null;

  for (const p of await productosActivos()) {
    if (clave(p.nombre) === buscado || clave(p.descripcion ?? "") === buscado) {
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

async function continuarPedido(
  numero: string,
  sesion: Sesion,
  texto: string,
): Promise<Respuesta> {
  sesion.ultimoMensaje = Date.now();

  if (sesion.estado === "agregando") {
    const encontrado = await buscarProducto(texto);
    if (!encontrado) {
      sesion.estado = "confirmando";
      return {
        comando: "pedido: pregunta si termina",
        texto: TEXTO_CONFIRMACION,
      };
    }

    const existente = sesion.items.find(
      (i) => i.id_producto === encontrado.item.id_producto,
    );
    if (existente) existente.cantidad += encontrado.cantidad;
    else
      sesion.items.push({ ...encontrado.item, cantidad: encontrado.cantidad });

    return {
      comando: `pedido: agregó ${encontrado.cantidad} x ${encontrado.item.nombre}`,
      texto: [
        textoPedido(sesion.items),
        "",
        "Escribí el próximo producto, o cualquier otra cosa para terminar.",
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
    const total = totalPedido(sesion.items);
    ultimosPedidos.set(numero, sesion.items.map((i) => ({ ...i })));
    return {
      comando: "pedido: confirmado",
      texto: [
        "✅ *¡Pedido confirmado!*",
        "",
        textoPedido(sesion.items),
        "",
        "Gracias por tu compra. Nos vamos a comunicar con vos para coordinar la entrega.",
      ].join("\n"),
      pedidoConfirmado: { items: sesion.items, total },
    };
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

  if (respuesta === "cancelar") {
    sesiones.delete(numero);
    return {
      comando: "pedido: cancelado",
      texto:
        "❌ Pedido cancelado. Escribí *pedido* cuando quieras empezar otro.",
    };
  }

  return {
    comando: "pedido: respuesta no válida",
    texto: ["No entendí tu respuesta.", "", TEXTO_CONFIRMACION].join("\n"),
  };
}

// ---------- comandos ----------

// Arma un pedido nuevo con los productos del último pedido confirmado, con
// los precios de hoy. Los productos que ya no se venden se dejan afuera.
async function repetirPedido(numero: string): Promise<string> {
  const anterior = ultimosPedidos.get(numero);
  if (!anterior) {
    return "Todavía no tenés un pedido confirmado para repetir. Escribí *pedido* para hacer uno.";
  }

  const activos = await productosActivos();
  const items: ItemPedido[] = [];
  const sinStock: string[] = [];
  for (const i of anterior) {
    const p = activos.find((a) => a.id_producto === i.id_producto);
    if (p) {
      items.push({
        ...i,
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
    "Podés agregar más productos de a uno, o escribí cualquier otra cosa para terminar.",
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
        "🛒 *Empecemos tu pedido.*",
        "Escribí los productos *de a uno por mensaje*. Podés poner la cantidad adelante (por ejemplo: *3 catalán*).",
        "Cuando termines, escribí cualquier otra cosa.",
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

  const comando = buscarComando(texto);
  if (!comando) return { comando: null, texto: listaDeComandos(numero) };
  return {
    comando: comando.nombre ?? comando.palabras[0],
    texto: await comando.responder(numero),
  };
}
