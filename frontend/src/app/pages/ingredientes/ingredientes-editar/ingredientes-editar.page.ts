import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { IngredientesService } from '../../../services/api/ingredientes.service';

@Component({
  selector: 'app-ingredientes-editar',
  templateUrl: './ingredientes-editar.page.html',
  styleUrls: ['./ingredientes-editar.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class IngredientesEditarPage implements OnInit {
  private readonly ingredientesService = inject(IngredientesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  public id: number | null = null;
  public nombre = signal('');
  public cargando = signal(true);
  public guardando = signal(false);
  public ingredienteCargado = signal(false);
  public errorMessage = signal('');

  async ngOnInit(): Promise<void> {
    const rawId = this.route.snapshot.paramMap.get('id');
    const id = Number(rawId);
    if (!rawId || !Number.isSafeInteger(id) || id < 1) {
      this.errorMessage.set('El identificador del ingrediente no es válido.');
      this.cargando.set(false);
      return;
    }

    try {
      const ingrediente = await this.ingredientesService.getById(id);
      this.id = ingrediente.id_ingrediente;
      this.nombre.set(ingrediente.nombre);
      this.ingredienteCargado.set(true);
    } catch {
      this.errorMessage.set('No se pudo cargar el ingrediente.');
    } finally {
      this.cargando.set(false);
    }
  }

  async guardar(): Promise<void> {
    const nombre = this.nombre().trim();
    if (!this.ingredienteCargado() || this.id === null) {
      this.errorMessage.set('No se pudo cargar el ingrediente para editarlo.');
      return;
    }
    if (!nombre) {
      this.errorMessage.set('El nombre del ingrediente es obligatorio.');
      return;
    }

    this.errorMessage.set('');
    this.guardando.set(true);
    try {
      await this.ingredientesService.update(this.id, { nombre });
      await this.router.navigate(['/admin/ingredientes']);
    } catch {
      this.errorMessage.set('No se pudo guardar el ingrediente. Intenta nuevamente.');
    } finally {
      this.guardando.set(false);
    }
  }
}
