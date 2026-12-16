// Chatbot de WhatsApp: decide qué responder a cada mensaje.
// No sabe nada de WhatsApp ni de Fastify: recibe un texto y devuelve la respuesta.
// La ruta del webhook (routes/whatsapp) es la que recibe y envía.
//
// Para agregar un comando nuevo, sumá un objeto a la lista "comandos":
// la lista de ayuda se arma sola con las palabras y la descripción.

import { productosRepository } from "../repositories/productos-repository.ts";

export type Comando = {
  // Palabras que lo activan, ya normalizadas (minúscula y sin tildes)
  palabras: string[];
  // Lo que aparece en la lista de comandos
  descripcion: string;
  responder: () => Promise<string>;
};

export type Respuesta = {
  // Comando que respondió, o null si se mandó la lista de comandos
  comando: string | null;
  texto: string;
};

// Precio con formato uruguayo: 1234.5 -> "$ 1.234,5".
// PostgreSQL devuelve los NUMERIC como texto, por eso el Number().
function formatearPrecio(precio: number | string): string {
  return `$ ${Number(precio).toLocaleString("es-UY")}`;
}

// Enlace a la pantalla de login que manda el bot: WHATSAPP_URL_SITIO + "/login".
// WhatsApp no convierte "localhost" en enlace (no es un dominio), por eso:
// - Probando en la compu: WHATSAPP_URL_SITIO=http://localtest.me:3000/whatsapp
//   (localtest.me apunta a 127.0.0.1) -> la API redirige a FRONT_URL/login.
// - Con el sitio publicado: WHATSAPP_URL_SITIO=https://<dominio-del-frontend>.
// Si no está, usa FRONT_URL (que WhatsApp no muestra como enlace si es localhost).
export function urlLogin(): string {
  const sitio = process.env.WHATSAPP_URL_SITIO || process.env.FRONT_URL || "https://localhost:4200";
  return `${sitio.replace(/\/+$/, "")}/login`;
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

export const comandos: Comando[] = [
  {
    palabras: ["menu"],
    descripcion: "ver los productos que hacemos",
    async responder() {
      const productos = await productosActivos();
      if (productos.length === 0) return "Por ahora no tenemos productos disponibles.";
      const lineas = productos.map((p) => `• ${p.descripcion || p.nombre}`);
      return ["🥖 *Nuestros productos*", "", ...lineas, "", "Escribí *precios* para ver cuánto sale cada uno."].join("\n");
    },
  },
  {
    palabras: ["precios", "precio"],
    descripcion: "ver el precio de cada producto",
    async responder() {
      const productos = await productosActivos();
      if (productos.length === 0) return "Por ahora no tenemos productos disponibles.";
      const lineas = productos.map(
        (p) => `• ${p.descripcion || p.nombre} (${p.peso_unitario} g): ${formatearPrecio(p.precio_unitario)}`,
      );
      return ["💲 *Precios por unidad*", "", ...lineas].join("\n");
    },
  },
  {
    palabras: ["ingresar", "login", "entrar", "cuenta"],
    descripcion: "entrar al sitio para hacer tu pedido",
    async responder() {
      return ["🔗 Ingresá al sitio de Pan Comido para hacer tu pedido:", urlLogin()].join("\n");
    },
  },
];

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

// Busca el primer comando cuya palabra aparezca en el mensaje como palabra
// completa: "menu", "el menú por favor" y "MENÚ!" activan "menu";
// "menudo" no.
export function buscarComando(texto: string): Comando | null {
  const palabrasDelMensaje = normalizar(texto).split(" ");
  return comandos.find((c) => c.palabras.some((p) => palabrasDelMensaje.includes(p))) ?? null;
}

export function listaDeComandos(): string {
  const lineas = comandos.map((c) => `• *${c.palabras[0]}*: ${c.descripcion}`);
  return [
    "👋 ¡Hola! Soy el asistente de Pan Comido.",
    "Escribí una de estas palabras:",
    "",
    ...lineas,
    "",
    `🔗 O entrá directo al sitio: ${urlLogin()}`,
  ].join("\n");
}

// WhatsApp no acepta textos de más de 4096 caracteres: si la respuesta es más
// larga (por ejemplo, un menú con muchos productos), la dividimos en varios
// mensajes, cortando siempre entre líneas.
export const MAXIMO_CARACTERES = 4096;

export function dividirEnMensajes(texto: string, maximo = MAXIMO_CARACTERES): string[] {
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

export async function responderMensaje(texto: string): Promise<Respuesta> {
  const comando = buscarComando(texto);
  if (!comando) return { comando: null, texto: listaDeComandos() };
  return { comando: comando.palabras[0], texto: await comando.responder() };
}
