import type { Pedido, PedidoInput } from "../models/pedido-model.ts";

export const pedidosRepository = {
  async getAll(): Promise<Pedido[]> {
    throw new Error("No implementado");
  },

  async getById(id_pedido: number): Promise<Pedido | undefined> {
    throw new Error("No implementado");
  },

  async create(datos: PedidoInput): Promise<Pedido> {
    throw new Error("No implementado");
  },

  async update(
    id_pedido: number,
    datos: PedidoInput,
  ): Promise<Pedido | undefined> {
    throw new Error("No implementado");
  },

  async delete(id_pedido: number): Promise<Pedido | undefined> {
    throw new Error("No implementado");
  },
};
