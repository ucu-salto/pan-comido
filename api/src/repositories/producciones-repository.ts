import { myPool } from "../db/database.ts";
import type {
  Produccion,
  ProduccionInput,
  ProduccionUpdate,
} from "../models/produccion-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class ProduccionesRepository implements BaseRepository<Produccion> {
  async getAll(): Promise<Produccion[]> {
    const resultado = await myPool.query<Produccion>(
      "SELECT * FROM produccion ORDER BY fecha DESC, numero DESC",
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

  async delete(id_produccion: number): Promise<boolean> {
    const resultado = await myPool.query(
      "DELETE FROM produccion WHERE id_produccion = $1",
      [id_produccion],
    );
    return resultado.rowCount === 1;
  }
}

export const produccionesRepository = new ProduccionesRepository();
