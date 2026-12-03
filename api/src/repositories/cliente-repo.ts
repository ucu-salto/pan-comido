import { myPool } from "../db/database.ts";
import type { Cliente, ClienteInput, } from "../models/clientes-model.ts";
import type { BaseRepository } from "./base-repo.ts";


class ClientesRepository implements BaseRepository<Cliente> {
  async getAll(): Promise<Cliente[]> {
    const resultado = await myPool.query<Cliente>(
      "SELECT * FROM clientes ORDER BY id_cliente",
    );
    return resultado.rows;
  }
  async getById(id_cliente: number): Promise<Cliente | null> {
    const resultado = await myPool.query<Cliente>(
      "SELECT * FROM clientes WHERE id_cliente = $1",
      [id_cliente],
    );
    return resultado.rows[0] ?? null;
  }
  async create(cliente: ClienteInput): Promise<Cliente> {
    const resultado = await myPool.query<Cliente>(
      `INSERT INTO clientes
        (id_cliente, telefono, saldo)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        cliente.id_cliente,
        cliente.telefono,
        cliente.saldo,
      ],
    );
    return resultado.rows[0];
  }

  async replace(
    id_cliente: number,
    cliente: ClienteInput,
  ): Promise<Cliente | null> {
    const resultado = await myPool.query<Cliente>(
      `UPDATE clientes SET
        telefono = $1,
        saldo = $2
       WHERE id_cliente = $3
       RETURNING *`,
      [
        cliente.telefono,
        cliente.saldo,
        id_cliente,
      ],
    );
    return resultado.rows[0] ?? null;
  }
    async update(
      id_cliente: number,
      cliente: Partial<ClienteInput>,
    ): Promise<Cliente | null> {
      const resultado = await myPool.query<Cliente>(
        `UPDATE clientes SET
          telefono = COALESCE($1, telefono),
          saldo = COALESCE($2, saldo)
         WHERE id_cliente = $3
         RETURNING *`,
        [
          cliente.telefono ?? null,
          cliente.saldo ?? null,
          id_cliente,
        ],
      );
      return resultado.rows[0] ?? null;
    }
  async delete(id_cliente: number): Promise<boolean> {
    const resultado = await myPool.query(
      "UPDATE clientes SET fecha_desactivado = NOW() WHERE id_cliente = $1",
      [id_cliente],
    );
    return resultado.rowCount === 1;
  }
}

export const clientesRepository = new ClientesRepository();
