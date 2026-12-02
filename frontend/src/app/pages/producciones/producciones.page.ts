import { Component, OnInit, inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProduccionesService } from '../../services/producciones.service';
import { Produccion } from '../../models/produccion.model';

@Component({
  selector: 'app-producciones',
  templateUrl: './producciones.page.html',
  styleUrls: ['./producciones.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // <-- Esta sola línea te ahorra todas las importaciones de Ionic
  imports: [CommonModule, FormsModule]
})
export class ProduccionesPage implements OnInit {
  private produccionesService = inject(ProduccionesService);
  producciones: Produccion[] = [];

  ngOnInit() {
    this.cargarProducciones();
  }

  cargarProducciones() {
    this.produccionesService.getAll().subscribe({
      next: (datos: Produccion[]) => this.producciones = datos,
      error: (err: unknown) => console.error('Error cargando producciones', err)
    });
  }
}

