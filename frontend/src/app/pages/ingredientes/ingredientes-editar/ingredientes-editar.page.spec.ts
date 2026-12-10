import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { IngredientesService } from '../../../services/api/ingredientes.service';

import { IngredientesEditarPage } from './ingredientes-editar.page';

describe('IngredientesEditarPage', () => {
  let component: IngredientesEditarPage;
  let fixture: ComponentFixture<IngredientesEditarPage>;
  let actualizados: unknown[];
  let rutas: unknown[];

  beforeEach(async () => {
    actualizados = [];
    rutas = [];

    await TestBed.configureTestingModule({
      imports: [IngredientesEditarPage],
      providers: [
        provideRouter([]),
        {
          provide: IngredientesService,
          useValue: {
            getById: async (id: number) => ({ id_ingrediente: id, nombre: 'harina' }),
            update: async (id: number, datos: { nombre: string }) => {
              actualizados.push({ id, datos });
              return { id_ingrediente: id, ...datos };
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

    fixture = TestBed.createComponent(IngredientesEditarPage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id_ingrediente', '1');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('carga el ingrediente de la ruta y se lo pasa al formulario', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.ingredienteResource.value()).toEqual({ id_ingrediente: 1, nombre: 'harina' });
    expect(fixture.nativeElement.querySelector('app-ingrediente-form')).toBeTruthy();
  });

  it('al guardar llama a update y vuelve al listado', async () => {
    await component.guardarCambios({ nombre: 'harina 000' });

    expect(actualizados).toEqual([{ id: 1, datos: { nombre: 'harina 000' } }]);
    expect(rutas).toEqual([['/admin/ingredientes']]);
  });

  it('al cancelar solo vuelve al listado', async () => {
    await component.volverAlListado();

    expect(actualizados).toEqual([]);
    expect(rutas).toEqual([['/admin/ingredientes']]);
  });

  it('con doble clic guarda los cambios una sola vez', async () => {
    await Promise.all([
      component.guardarCambios({ nombre: 'harina 000' }),
      component.guardarCambios({ nombre: 'harina 000' }),
    ]);

    expect(actualizados).toEqual([{ id: 1, datos: { nombre: 'harina 000' } }]);
  });

  it('si la API falla muestra el error y permite volver a guardar', async () => {
    const service = TestBed.inject(IngredientesService);
    service.update = async () => {
      throw new Error('falló');
    };

    await component.guardarCambios({ nombre: 'harina 000' });

    expect(component.errorGuardado()).toContain('No se pudo guardar');
    expect(component.guardando()).toBe(false);
    expect(rutas).toEqual([]);
  });

  it('pasa un solo título al formulario', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ion-title')).toBeNull();
    expect(fixture.nativeElement.querySelector('ion-card-title').textContent).toContain('Editar ingrediente');
  });
});
