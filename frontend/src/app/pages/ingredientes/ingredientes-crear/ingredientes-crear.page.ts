import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { IngredienteFormComponent } from '../../../component/ingrediente-form/ingrediente-form.form';
import type { IngredienteInput } from '../../../models/ingredientes.model';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-crear',
  templateUrl: './ingredientes-crear.page.html',
  styleUrls: ['./ingredientes-crear.page.scss'],
  imports: [IonContent, IngredienteFormComponent],
})
export class IngredientesCrearPage {
  private ingredientesService = inject(IngredientesService);
  private router = inject(Router);

  public ingredienteVacio = signal<IngredienteInput>({ nombre: '' });

  public errorGuardado = signal<string | null>(null);
  public guardando = signal(false);

  public async crearIngrediente(ingrediente: IngredienteInput): Promise<void> {
    // evita que un doble clic cree el ingrediente dos veces
    if (this.guardando()) {
      return;
    }
    this.guardando.set(true);
    this.errorGuardado.set(null);

    try {
      await this.ingredientesService.create(ingrediente);
    } catch (error) {
      console.error('Error al crear el ingrediente:', error);
      this.errorGuardado.set('No se pudo crear el ingrediente. Intentalo de nuevo');
      this.guardando.set(false);
      return;
    }

    await this.router.navigate(['/admin/ingredientes']);
  }

  public async volverAlListado(): Promise<void> {
    await this.router.navigate(['/admin/ingredientes']);
  }
}
