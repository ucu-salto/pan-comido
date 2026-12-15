import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProduccionPedidoProducto } from '../../models/produccion-pedido';
import { Producto } from './productos.service';

@Service()
export class ProduccionPedidosService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/producciones';

  getPedidosProductos(id_produccion: number): Promise<ProduccionPedidoProducto[]> {
    return firstValueFrom(this.http.get<ProduccionPedidoProducto[]>(`${this.url}/${id_produccion}/pedidos-productos`));
  }

  getProductosDisponibles(id_produccion: number): Promise<Producto[]> {
    return firstValueFrom(this.http.get<Producto[]>(`${this.url}/${id_produccion}/productos-disponibles`));
  }
}
