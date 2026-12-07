import { myPool } from "../db/database.ts";
import type {
  Cliente,
  ClienteInput,
  ClienteUpdate,
} from "../models/clientes-model.ts";
import type { BaseRepository } from "./base-repo.ts";

class ClientesRepository implements BaseRepository<Cliente> {
  async delete(id_cliente: number): Promise<boolean> {
    const resultado = await myPool.query(
      `UPDATE usuarios
       SET fecha_desactivado = CURRENT_TIMESTAMP
       WHERE id_usuario = $1
         AND fecha_desactivado IS NULL
         AND EXISTS (
           SELECT 1 FROM clientes WHERE id_cliente = $1
         )`,
      [id_cliente],
    );
    return resultado.rowCount === 1;
  }

  async getAll(): Promise<Cliente[]> {
    const resultado = await myPool.query<Cliente>(
      `SELECT *
       FROM clientes C
       JOIN usuarios U ON C.id_cliente = U.id_usuario
       WHERE U.fecha_desactivado IS NULL`,
    );
    return resultado.rows.map((cliente) => ({
      ...cliente,
      saldo: Number(cliente.saldo),
    }));
  }

  async getById(id_cliente: number): Promise<Cliente | null> {
    const resultado = await myPool.query<Cliente>(
      `SELECT *
       FROM clientes C
       JOIN usuarios U ON C.id_cliente = U.id_usuario
       WHERE C.id_cliente = $1
         AND U.fecha_desactivado IS NULL`,
      [id_cliente],
    );
    const cliente = resultado.rows[0];
    return cliente ? { ...cliente, saldo: Number(cliente.saldo) } : null;
  }

  async create(cliente: ClienteInput): Promise<Cliente> {
    const resultado = await myPool.query<Cliente>(
      `WITH nuevos_usuarios AS (
         INSERT INTO usuarios (username, nombre, email, rol)
         VALUES ($1, $2, $3, 'CLIENTE')
         RETURNING id_usuario
       )
       INSERT INTO clientes (id_cliente, telefono)
       SELECT id_usuario, $4
       FROM nuevos_usuarios
       RETURNING id_cliente`,
      [cliente.username, cliente.nombre, cliente.email, cliente.telefono],
    );
    const id_creado = resultado.rows[0].id_cliente;
    const clienteCreado = await this.getById(id_creado);
    if (!clienteCreado) throw new Error("Error al crear el cliente");
    return clienteCreado;
  }

  async update(
    id_cliente: number,
    cliente: ClienteUpdate,
  ): Promise<Cliente | null> {
    const resultado = await myPool.query<Cliente>(
      `WITH usuario_actualizado AS (
         UPDATE usuarios SET
           username = COALESCE($1, username),
           nombre = COALESCE($2, nombre),
           email = COALESCE($3, email)
         WHERE id_usuario = $4
           AND EXISTS (
             SELECT 1 FROM clientes WHERE id_cliente = $4
           )
         RETURNING id_usuario, username, nombre, email, rol,
           fecha_desactivado, activo
       )
       UPDATE clientes C SET
         telefono = COALESCE($5, C.telefono)
       FROM usuario_actualizado U
       WHERE C.id_cliente = U.id_usuario
       RETURNING U.id_usuario, U.username, U.nombre, U.email, U.rol,
         U.fecha_desactivado, U.activo,
         C.id_cliente, C.telefono, C.saldo, C.ultimo_pedido, C.ultimo_pago`,
      [
        cliente.username,
        cliente.nombre,
        cliente.email,
        id_cliente,
        cliente.telefono,
      ],
    );
    return resultado.rows[0] ?? null;
  }
}

export const clientesRepository = new ClientesRepository();