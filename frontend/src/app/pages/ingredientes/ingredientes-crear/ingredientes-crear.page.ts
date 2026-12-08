import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonTitle } from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';
import { IngredienteInput } from '../../../models/ingredientes.model';
import { IngredienteFormForm } from '../../../component/ingrediente-form/ingrediente-form.form';

@Component({
  selector: 'app-ingredientes-crear',
  templateUrl: './ingredientes-crear.page.html',
  styleUrls: ['./ingredientes-crear.page.scss'],
  imports: [IonContent, IonTitle, IngredienteFormForm],
})
export class IngredientesCrearPage {
  private ingredientesService = inject(IngredientesService);
  private router = inject(Router);

  public ingredienteVacio = signal<IngredienteInput>({ nombre: '' });

  public errorGuardado = signal<string | null>(null);

  public async crearIngrediente(ingrediente: IngredienteInput): Promise<void> {
    this.errorGuardado.set(null);

    try {
      await this.ingredientesService.create(ingrediente);
    } catch (error) {
      console.error('Error al crear el ingrediente:', error);
      this.errorGuardado.set('No se pudo crear el ingrediente. Intentalo de nuevo');
      return;
    }

    await this.router.navigate(['/admin/ingredientes']);
  }

  public async volverAlListado(): Promise<void> {
    await this.router.navigate(['/admin/ingredientes']);
  }
}
