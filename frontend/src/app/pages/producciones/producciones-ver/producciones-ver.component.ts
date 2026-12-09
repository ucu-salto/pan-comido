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
}

