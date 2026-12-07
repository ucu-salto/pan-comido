import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { Produccion } from '../../../models/produccion.model';

@Component({
  selector: 'app-ver-producciones',

  templateUrl: './producciones-ver.component.html',

  //templateUrl: './ver-producciones.page.html',

  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, RouterLink],
})
export class VerProducciones implements OnInit {
  private produccionesService = inject(ProduccionesService);
  private route = inject(ActivatedRoute);

  produccion = signal<Produccion | null>(null);

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id_produccion'));
    const data = await this.produccionesService.getById(id);
    this.produccion.set(data);
  }
}
