import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { IngredientesService } from '../../../services/api/ingredientes.service';

import { IngredientesCrearPage } from './ingredientes-crear.page';

describe('IngredientesCrearPage', () => {
  let component: IngredientesCrearPage;
  let fixture: ComponentFixture<IngredientesCrearPage>;
  let creados: unknown[];
  let rutas: unknown[];

  beforeEach(async () => {
    creados = [];
    rutas = [];

    await TestBed.configureTestingModule({
      imports: [IngredientesCrearPage],
      providers: [
        provideRouter([]),
        {
          provide: IngredientesService,
          useValue: {
            create: async (datos: unknown) => {
              creados.push(datos);
              return { id_ingrediente: 1, nombre: 'harina' };
            },
          },
        },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    router.navigate = async (commands: unknown[]) => {
      rutas.push(commands);
      return true;
    };

    fixture = TestBed.createComponent(IngredientesCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('pasa un ingrediente vacío al formulario', () => {
    expect(component.ingredienteVacio()).toEqual({ nombre: '' });
  });

  it('al guardar llama a create y vuelve al listado', async () => {
    await component.crearIngrediente({ nombre: 'harina' });

    expect(creados).toEqual([{ nombre: 'harina' }]);
    expect(rutas).toEqual([['/admin/ingredientes']]);
  });

  it('al cancelar solo vuelve al listado', async () => {
    await component.volverAlListado();

    expect(creados).toEqual([]);
    expect(rutas).toEqual([['/admin/ingredientes']]);
  });

  it('con doble clic crea el ingrediente una sola vez', async () => {
    await Promise.all([
      component.crearIngrediente({ nombre: 'harina' }),
      component.crearIngrediente({ nombre: 'harina' }),
    ]);

    expect(creados).toEqual([{ nombre: 'harina' }]);
  });

  it('si la API falla muestra el error y permite volver a guardar', async () => {
    const service = TestBed.inject(IngredientesService);
    service.create = async () => {
      throw new Error('falló');
    };

    await component.crearIngrediente({ nombre: 'harina' });

    expect(component.errorGuardado()).toContain('No se pudo crear');
    expect(component.guardando()).toBe(false);
    expect(rutas).toEqual([]);
  });

  it('pasa un solo título al formulario', () => {
    expect(fixture.nativeElement.querySelector('ion-title')).toBeNull();
    expect(fixture.nativeElement.querySelector('ion-card-title').textContent).toContain('Nuevo ingrediente');
  });
});
