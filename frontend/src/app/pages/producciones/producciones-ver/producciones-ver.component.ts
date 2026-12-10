import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { ProduccionesService } from '../../../services/api/producciones.service';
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

  id = Number(this.route.snapshot.paramMap.get('id_produccion'));
  produccion = signal<Produccion | null>(null);

  // Trae los productos pedidos para esta producción
  productosResource = httpResource<any[]>(
    () => `http://localhost:3000/producciones/${this.id}/productos`
  );

  // Trae los ingredientes necesarios calculados automáticamente
  ingredientesResource = httpResource<any[]>(
    () => `http://localhost:3000/producciones/${this.id}/ingredientes`
  );

  async ngOnInit() {
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }
  obtenerEstado(prod: Produccion): 'Abierta' | 'En curso' | 'Cerrada' {
  if (!prod.fecha_inicio) {
    return 'Abierta';
  }

  if (prod.fecha_fin) {
    const ahora = new Date();
    // Si guardaste fecha_fin restando el offset local (hora Uruguay), comparamos con la misma base:
    const ahoraLocal = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    const fin = new Date(prod.fecha_fin);

    if (ahoraLocal >= fin) {
      return 'Cerrada';
    }
  }

  return 'En curso';
  }

  calcularBandejas(prod: { nombre: string; cantidad: number }): number {
    const nombre = prod.nombre.toLowerCase();
    let porBandeja = 12; // Capacidad estándar por defecto

    if (nombre.includes('bauru')) {
      porBandeja = 8; // Piezas grandes
    } else if (nombre.includes('catalán') || nombre.includes('catalan')) {
      porBandeja = 10;
    } else if (nombre.includes('tortuga') || nombre.includes('viena')) {
      porBandeja = 12;
    } else if (nombre.includes('factura') || nombre.includes('medialuna')) {
      porBandeja = 24; // Piezas chicas
    }

    return Math.ceil(prod.cantidad / porBandeja);
  }

  totalBandejas(): number {
    const productos = this.productosResource.value() ?? [];
    return productos.reduce((total, prod) => total + this.calcularBandejas(prod), 0);
  }

  formatearCantidad(cantidadGramos: number): string {
  if (cantidadGramos >= 1000) {
    const kilos = Number((cantidadGramos / 1000).toFixed(2));
    return `${kilos} kg`;
  }
  return `${cantidadGramos} g`;
}


}



