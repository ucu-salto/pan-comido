// Convierte la respuesta del formulario de pedido (WhatsApp Flow) en un pedido.
// Lo usa routes/whatsapp/whatsapp-routes.ts cuando llega un mensaje
// interactive.type === "nfm_reply".
//
// El formulario manda (ver el Flow JSON en Meta):
//   cant_<id_producto>: cantidad (texto, puede venir vacío)
//   fecha_entrega:      "YYYY-MM-DD" (o un timestamp en ms, por las dudas)
//   notas:              texto opcional
//   flow_token:         lo agrega Meta, no lo usamos para el pedido

import { myPool } from "../db/database.ts";
import { pedidosRepository } from "../repositories/pedidos-repository.ts";

export type RespuestaFlow = Record<string, unknown>;

// Lee el response_json del mensaje. Devuelve null si no es JSON válido.
export function leerRespuestaFlow(responseJson: string): RespuestaFlow | null {
  try {
    const datos = JSON.parse(responseJson);
    return typeof datos === "object" && datos !== null ? (datos as RespuestaFlow) : null;
  } catch {
    return null;
  }
}

// Crea el pedido y devuelve el texto para contestarle al cliente.
// Los errores inesperados se lanzan para que la ruta los registre.
export async function crearPedidoDesdeFlow(telefono: string, respuesta: RespuestaFlow): Promise<string> {
  // 1. Buscar al cliente por teléfono.
  //    WhatsApp manda el número con código de país y sin "+" (ej: 59899123456),
  //    así que tiene que estar guardado igual en clientes.telefono.
  const { rows } = await myPool.query<{ id_cliente: number }>(
    "SELECT id_cliente FROM clientes WHERE telefono = $1",
    [telefono],
  );
  if (rows.length === 0) {
    return "No encontramos tu número como cliente de Pan Comido. Escribinos para darte de alta 🙂";
  }

  // 2. Los campos cant_<id_producto> pasan a la lista de productos.
  const productos = Object.entries(respuesta)
    .filter(([clave]) => clave.startsWith("cant_"))
    .map(([clave, valor]) => ({
      id_producto: Number(clave.slice("cant_".length)),
      cantidad: Number.parseInt(String(valor ?? ""), 10),
    }))
    .filter((p) => Number.isInteger(p.id_producto) && Number.isInteger(p.cantidad) && p.cantidad > 0);

  if (productos.length === 0) {
    return "No elegiste ningún producto. Escribí *menú* para volver a intentarlo.";
  }

  // 3. Fecha de entrega.
  let fecha = String(respuesta.fecha_entrega ?? "").trim();
  if (/^\d+$/.test(fecha)) fecha = new Date(Number(fecha)).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return "No entendimos la fecha de entrega. Escribí *menú* para volver a intentarlo.";
  }

  const notas =
    typeof respuesta.notas === "string" && respuesta.notas.trim() ? respuesta.notas.trim() : undefined;

  // 4. Crear el pedido con el mismo repositorio que usa POST /pedidos.
  //    id_produccion no va: el trigger de la base la asigna según fecha_entrega.
  try {
    const pedido = await pedidosRepository.create({
      id_cliente: rows[0].id_cliente,
      fecha_entrega: fecha,
      notas,
      productos,
    });
    const detalle = pedido.productos.map((p) => `• ${p.cantidad} x producto ${p.id_producto}`).join("\n");
    return `✅ Pedido #${pedido.id_pedido} registrado para el ${fecha}.\n${detalle}\nTotal: $${pedido.importe}`;
  } catch (err) {
    const code = (err as { code?: string }).code;
    // P0001 = RAISE EXCEPTION de un trigger (ej: no hay producción abierta para esa fecha)
    if (code === "P0001") return `No pudimos tomar el pedido: ${(err as Error).message}`;
    // 23503 = FK: algún id_producto del formulario no existe en la base
    if (code === "23503") return "Uno de los productos del formulario ya no está disponible. Avisanos y lo corregimos.";
    throw err;
  }
}
