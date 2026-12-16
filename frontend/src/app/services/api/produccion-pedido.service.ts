import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProduccionPedidoProducto, ProduccionProducto } from '../../models/produccion-pedido';
import { Producto } from './productos.service';

@Injectable({ providedIn: 'root' })
export class ProduccionPedidosService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/producciones';

  getPedidosProductos(id_produccion: number): Promise<ProduccionPedidoProducto[]> {
    return firstValueFrom(this.http.get<ProduccionPedidoProducto[]>(`${this.url}/${id_produccion}/pedidos-productos`));
  }

  getProductosActivos(id_produccion: number): Promise<Producto[]> {
    return firstValueFrom(this.http.get<Producto[]>(`${this.url}/${id_produccion}/productos-activos`));
  }

  getProduccionProductos(id_produccion: number): Promise<ProduccionProducto[]> {
    return firstValueFrom(this.http.get<ProduccionProducto[]>(`${this.url}/${id_produccion}/productos`));
  }

  marcarProductoElaborado(id_produccion: number, id_producto: number): Promise<void> {
    return firstValueFrom(this.http.patch<void>(`${this.url}/${id_produccion}/productos/${id_producto}/elaborado`, {}));
  }

  marcarProductoEnvasado(
    id_produccion: number,
    id_pedido: number,
    id_producto: number,
    envasado: boolean,
  ): Promise<{ actualizado: boolean }> {
    return firstValueFrom(
      this.http.patch<{ actualizado: boolean }>(`${this.url}/${id_produccion}/pedidos/${id_pedido}/productos`, {
        id_producto,
        envasado,
      }),
    );
  }
}
