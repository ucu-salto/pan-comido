import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { IngredientesCrearPage } from './ingredientes-crear.page';
import { IngredientesService } from '../../../services/api/ingredientes.service';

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
});
