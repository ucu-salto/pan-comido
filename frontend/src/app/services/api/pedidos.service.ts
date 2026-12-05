import { Service } from '@angular/core';
import { BaseApi } from './base-api';
import { Pedido } from '../../models/pedidos-models';

@Service()
export class PedidosService implements BaseApi<Pedido> {
  getAll(): Promise<Pedido[]> {
    throw new Error('Method not implemented.');
  }
  getById(id: number): Promise<Pedido | null> {
    throw new Error('Method not implemented.');
  }
  create(entity: Pedido): Promise<Pedido> {
    throw new Error('Method not implemented.');
  }
  update(id: number, entity: Partial<Pedido>): Promise<Pedido | null> {
    throw new Error('Method not implemented.');
  }
  delete(id: number): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
}
