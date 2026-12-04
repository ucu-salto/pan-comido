import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonInput,
  IonItem,
  IonText,
} from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-crear',
  templateUrl: './ingredientes-crear.page.html',
  styleUrls: ['./ingredientes-crear.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonInput,
    IonItem,
    IonText,
  ],
})
export class IngredientesCrearPage {
  private readonly ingredientesService = inject(IngredientesService);
  private readonly router = inject(Router);

  public nombre = '';
  public guardando = false;
  public errorMessage = '';

  async guardar(): Promise<void> {
    const nombre = this.nombre.trim();
    if (!nombre) {
      this.errorMessage = 'El nombre del ingrediente es obligatorio.';
      return;
    }

    this.errorMessage = '';
    this.guardando = true;
    try {
      await this.ingredientesService.create({ nombre });
      await this.router.navigate(['/admin/ingredientes']);
    } catch {
      this.errorMessage = 'No se pudo crear el ingrediente. Intenta nuevamente.';
    } finally {
      this.guardando = false;
    }
  }
}
