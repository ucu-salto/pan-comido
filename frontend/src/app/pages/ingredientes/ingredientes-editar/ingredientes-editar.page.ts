import { Component, inject, input, numberAttribute, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonText, IonTitle } from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';
import { IngredienteInput } from '../../../models/ingredientes.model';
import { IngredienteFormForm } from '../../../component/ingrediente-form/ingrediente-form.form';

@Component({
  selector: 'app-ingredientes-editar',
  templateUrl: './ingredientes-editar.page.html',
  styleUrls: ['./ingredientes-editar.page.scss'],
  imports: [IonContent, IonText, IonTitle, IngredienteFormForm],
})
export class IngredientesEditarPage {
  // viene de la ruta :id_ingrediente
  public id_ingrediente = input.required({ transform: numberAttribute });

  private ingredientesService = inject(IngredientesService);
  private router = inject(Router);

  public errorGuardado = signal<string | null>(null);

  public ingredienteResource = resource({
    params: () => ({ id_ingrediente: this.id_ingrediente() }),
    loader: async ({ params }) => await this.ingredientesService.getById(params.id_ingrediente),
  });

  public async guardarCambios(ingrediente: IngredienteInput): Promise<void> {
    this.errorGuardado.set(null);

    try {
      await this.ingredientesService.update(this.id_ingrediente(), ingrediente);
    } catch (error) {
      console.error('Error al actualizar el ingrediente:', error);
      this.errorGuardado.set('No se pudo guardar el ingrediente. Intentalo de nuevo');
      return;
    }

    await this.router.navigate(['/admin/ingredientes']);
  }

  public async volverAlListado(): Promise<void> {
    await this.router.navigate(['/admin/ingredientes']);
  }
}
