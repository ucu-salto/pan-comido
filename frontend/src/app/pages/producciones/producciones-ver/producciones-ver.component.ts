import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  effect,
  inject,
  OnInit,
  resource,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';
import { Produccion } from '../../../models/produccion.model';

@Component({
  selector: 'app-ver-producciones',
  templateUrl: './producciones-ver.component.html',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, RouterLink],
})
export class VerProducciones implements OnInit {
  private route = inject(ActivatedRoute);
  private produccionesService = inject(ProduccionesService);
  private produccionPedidosService = inject(ProduccionPedidosService);

  id = Number(this.route.snapshot.paramMap.get('id_produccion'));
  produccion = signal<Produccion | null>(null);

  productosResource = httpResource<any[]>(
    () => `http://localhost:3000/producciones/${this.id}/productos`
  );

  pedidosProductosResource = resource({
    params: () => this.id,
    loader: async ({ params: id_produccion }) => {
      return await this.produccionPedidosService.getPedidosProductos(id_produccion);
    },
  });

  ingredientesResource = httpResource<any[]>(
    () => `http://localhost:3000/producciones/${this.id}/ingredientes`
  );

  constructor() {
    // Si todos los productos están listos y la producción sigue abierta, la cierra automáticamente
    effect(async () => {
      const detalles = this.pedidosProductosResource.value();
      const prod = this.produccion();

      if (
        detalles &&
        detalles.length > 0 &&
        detalles.every((item) => Boolean(item.envasado)) &&
        prod &&
        !prod.fecha_fin
      ) {
        await this.produccionesService.cerrar(this.id);
        const actualizada = await this.produccionesService.getById(this.id);
        this.produccion.set(actualizada);
      }
    });
  }

  async ngOnInit() {
    this.pedidosProductosResource.reload();
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }

  async ionViewWillEnter() {
    this.pedidosProductosResource.reload();
    this.productosResource.reload();
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }

  obtenerEstado(prod: Produccion): 'Abierta' | 'Programada' | 'En curso' | 'Cerrada' {
    if (!prod.fecha_inicio) {
      return 'Abierta';
    }

    if (prod.fecha_fin) {
      return 'Cerrada';
    }

    const ahora = new Date();
    const ahoraLocal = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    const inicio = new Date(prod.fecha_inicio);

    if (ahoraLocal < inicio) {
      return 'Programada';
    }

    return 'En curso';
  }

  private obtenerCapacidadBandeja(nombreProducto: string): number {
    const nombre = nombreProducto.toLowerCase();

    if (nombre.includes('bauru')) return 6;
    if (nombre.includes('pan de viena')) return 7;
    if (nombre.includes('catalán') || nombre.includes('catalan')) return 28;
    if (nombre.includes('tortuga hamburguesa')) return 42;
    if (nombre.includes('tortuga') || nombre.includes('vienita')) return 30;

    return 6;
  }

  // Calcula dinámicamente las bandejas enteras de los productos PENDIENTES (!envasado)
  totalBandejas = computed(() => {
    const detalles = this.pedidosProductosResource.value();
    if (!detalles) return 0;

    const pendientesPorVariedad = new Map<string, number>();
    for (const item of detalles) {
      if (!item.envasado) {
        const actual = pendientesPorVariedad.get(item.nombre_producto) ?? 0;
        pendientesPorVariedad.set(item.nombre_producto, actual + item.cantidad);
      }
    }

    let total = 0;
    pendientesPorVariedad.forEach((cantidad, nombre) => {
      const capacidad = this.obtenerCapacidadBandeja(nombre);
      total += Math.ceil(cantidad / capacidad);
    });

    return total;
  });

  formatearCantidad(cantidadGramos: number): string {
    if (cantidadGramos >= 1000) {
      const kilos = Number((cantidadGramos / 1000).toFixed(2));
      return `${kilos} kg`;
    }
    return `${cantidadGramos} g`;
  }
}



