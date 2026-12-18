import { myPool } from "../db/database.ts";
import type {
  Produccion,
  ProduccionFiltro,
  ProduccionIngrediente,
  ProduccionInput,
  ProduccionProducto,
  ProduccionUpdate,
} from "../models/produccion-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class ProduccionesRepository implements BaseRepository<Produccion> {
  async getAll(filtro?: ProduccionFiltro): Promise<Produccion[]> {
    const condiciones: Record<ProduccionFiltro, string> = {
      hoy: "fecha = CURRENT_DATE",
      pasadas: "fecha < CURRENT_DATE",
      futuras: "fecha > CURRENT_DATE",
    };
    const where = filtro ? `WHERE ${condiciones[filtro]}` : "";

    const resultado = await myPool.query<Produccion>(
      `SELECT * FROM produccion ${where} ORDER BY fecha DESC, numero DESC`,
    );
    return resultado.rows;
  }

  async getActuales(): Promise<Produccion[]> {
    const resultado = await myPool.query<Produccion>(
      "SELECT * FROM produccion WHERE fecha = CURRENT_DATE ORDER BY numero",
    );
    return resultado.rows;
  }

  async getById(id_produccion: number): Promise<Produccion | null> {
    const resultado = await myPool.query<Produccion>(
      "SELECT * FROM produccion WHERE id_produccion = $1",
      [id_produccion],
    );
    return resultado.rows[0] ?? null;
  }

  async create(datos: ProduccionInput): Promise<Produccion> {
    const resultado = await myPool.query<Produccion>(
      `INSERT INTO produccion
        (fecha, numero, inicio, fecha_inicio, fecha_fin)
       VALUES (
         $1,
         COALESCE(
           (SELECT MAX(numero) + 1 FROM produccion WHERE fecha = $1),
           1
         ),
         COALESCE($2, 1),
         $3,
         $4
       )
       RETURNING *`,
      [
        datos.fecha,
        datos.inicio ?? null,
        datos.fecha_inicio ?? null,
        datos.fecha_fin ?? null,
      ],
    );
    return resultado.rows[0];
  }

  async update(
    id_produccion: number,
    datos: ProduccionUpdate,
  ): Promise<Produccion | null> {
    // Iniciar = pasar fecha_inicio de NULL a una fecha. Solo se permite
    // si la producción es del día actual y sigue abierta.
    const quiereIniciar =
      datos.fecha_inicio !== undefined && datos.fecha_inicio !== null;
    if (quiereIniciar) {
      const permitida = await myPool.query(
        `SELECT 1 FROM produccion
          WHERE id_produccion = $1
            AND fecha = CURRENT_DATE
            AND fecha_inicio IS NULL`,
        [id_produccion],
      );
      if (permitida.rowCount === 0) {
        const existe = await myPool.query(
          "SELECT 1 FROM produccion WHERE id_produccion = $1",
          [id_produccion],
        );
        const error: any = new Error(
          existe.rowCount
            ? "Solo se puede iniciar una producción del día actual que esté abierta"
            : "Producción no encontrada",
        );
        error.status = existe.rowCount ? 409 : 404;
        throw error;
      }
    }

    const resultado = await myPool.query<Produccion>(
      `UPDATE produccion SET
        fecha = COALESCE($1, fecha),
        inicio = COALESCE($2, inicio),
        fecha_inicio = CASE WHEN $3 THEN $4 ELSE fecha_inicio END,
        fecha_fin = COALESCE($5, fecha_fin)
       WHERE id_produccion = $6
       RETURNING *`,
      [
        datos.fecha ?? null,
        datos.inicio ?? null,
        datos.fecha_inicio !== undefined,
        datos.fecha_inicio ?? null,
        datos.fecha_fin ?? null,
        id_produccion,
      ],
    );
    return resultado.rows[0] ?? null;
  }

  async getProductos(id_produccion: number): Promise<ProduccionProducto[]> {
    const resultado = await myPool.query<ProduccionProducto>(
      `SELECT p.id_producto,
              p.nombre,
              SUM(pp.cantidad)::int AS cantidad,
              COALESCE(prp.fecha_elaborado IS NOT NULL, false) AS elaborado
         FROM pedidos ped
         JOIN pedido_productos pp ON pp.id_pedido = ped.id_pedido
         JOIN productos p ON p.id_producto = pp.id_producto
         LEFT JOIN produccion_productos prp
           ON prp.id_produccion = ped.id_produccion
          AND prp.id_producto = pp.id_producto
        WHERE ped.id_produccion = $1
          AND ped.estado <> 'CANCELADO'
        GROUP BY p.id_producto, p.nombre, prp.fecha_elaborado
        ORDER BY p.nombre`,
      [id_produccion],
    );
    return resultado.rows;
  }

  async getIngredientes(
    id_produccion: number,
  ): Promise<ProduccionIngrediente[]> {
    const resultado = await myPool.query<ProduccionIngrediente>(
      `SELECT i.id_ingrediente, i.nombre,
              ROUND(SUM(pp.cantidad::numeric / p.cantidad_salida * pi.cantidad))::int AS cantidad
         FROM pedidos ped
         JOIN pedido_productos pp ON pp.id_pedido = ped.id_pedido
         JOIN productos p ON p.id_producto = pp.id_producto
         JOIN producto_ingredientes pi ON pi.id_producto = p.id_producto
         JOIN ingredientes i ON i.id_ingrediente = pi.id_ingrediente
        WHERE ped.id_produccion = $1
          AND ped.estado <> 'CANCELADO'
        GROUP BY i.id_ingrediente, i.nombre
        ORDER BY i.nombre`,
      [id_produccion],
    );
    return resultado.rows;
  }

  async delete(id_produccion: number): Promise<boolean> {
    const resultado = await myPool.query(
      "DELETE FROM produccion WHERE id_produccion = $1",
      [id_produccion],
    );
    return resultado.rowCount === 1;
  }
}

export const produccionesRepository = new ProduccionesRepository();
