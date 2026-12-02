import { myPool } from "../db/database.ts";
import type { Cliente } from "../Models/clientes-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class ClienteRepository implements BaseRepository<Cliente> {
  async getAll(): Promise<Cliente[]> {
    const res = await myPool.query("SELECT * FROM clientes");
    return res.rows.map((row) => ({
      id: Number(row.id_cliente),
      telefono: row.telefono,
      saldo: Number(row.saldo),
      ultimoPedido: row.ultimo_pedido,
      ultimoPago: row.ultimo_pago,
    })) as Cliente[];
  }

  async getById(id: number): Promise<Cliente | null> {
    const res = await myPool.query(
      "SELECT * FROM clientes WHERE id_cliente = $1",
      [id],
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: Number(row.id_cliente),
      telefono: row.telefono,
      saldo: Number(row.saldo),
      ultimoPedido: row.ultimo_pedido,
      ultimoPago: row.ultimo_pago,
    } as Cliente;
  }

  async create(entity: Cliente): Promise<Cliente> {
    const res = await myPool.query(
      "INSERT INTO clientes (id_cliente, telefono, saldo, ultimo_pedido, ultimo_pago) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [
        entity.id,
        entity.telefono,
        entity.saldo,
        entity.ultimoPedido,
        entity.ultimoPago,
      ],
    );
    const row = res.rows[0];
    return {
      id: Number(row.id_cliente),
      telefono: row.telefono,
      saldo: Number(row.saldo),
      ultimoPedido: row.ultimo_pedido,
      ultimoPago: row.ultimo_pago,
    } as Cliente;
  }

  async update(id: number, entity: Partial<Cliente>): Promise<Cliente | null> {
    const columns: Array<[keyof Cliente, string]> = [
      ["id", "id_cliente"],
      ["telefono", "telefono"],
      ["saldo", "saldo"],
      ["ultimoPedido", "ultimo_pedido"],
      ["ultimoPago", "ultimo_pago"],
    ];
    const updates = columns.filter(([key]) => entity[key] !== undefined);
    if (updates.length === 0) return this.getById(id);

    const values = updates.map(([key]) => entity[key]);
    const assignments = updates.map(
      ([, column], index) => `${column} = $${index + 1}`,
    );
    values.push(id);
    const res = await myPool.query(
      `UPDATE clientes SET ${assignments.join(", ")} WHERE id_cliente = $${values.length} RETURNING *`,
      values,
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: Number(row.id_cliente),
      telefono: row.telefono,
      saldo: Number(row.saldo),
      ultimoPedido: row.ultimo_pedido,
      ultimoPago: row.ultimo_pago,
    } as Cliente;
  }

  async delete(id: number): Promise<boolean> {
    const res = await myPool.query("DELETE FROM clientes WHERE id_cliente = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
}

export const clienteRepository = new ClienteRepository();
