import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { IngredientesService } from '../../../services/api/ingredientes.service';

import { IngredientesListaPage } from './ingredientes-lista.page';

describe('IngredientesListaPage', () => {
  let component: IngredientesListaPage;
  let fixture: ComponentFixture<IngredientesListaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredientesListaPage],
      providers: [
        provideRouter([]),
        {
          provide: IngredientesService,
          useValue: {
            getAll: () =>
              Promise.resolve([
                { id_ingrediente: 1, nombre: 'harina' },
                { id_ingrediente: 2, nombre: 'sal' },
              ]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredientesListaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tiene un botón para crear un ingrediente', () => {
    const botonCrear = fixture.nativeElement.querySelector('ion-button[href="/admin/ingredientes/crear"]');

    expect(botonCrear).toBeTruthy();
    expect(botonCrear.textContent).toContain('Crear');
    expect(botonCrear.getAttribute('color')).toBe('success');
    expect(botonCrear.closest('ion-row').classList).toContain('ion-justify-content-end');
  });

  it('muestra una card por cada ingrediente con su nombre como título', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const titulos = fixture.nativeElement.querySelectorAll('ion-card-title');
    expect(titulos.length).toBe(2);
    expect(titulos[0].textContent).toContain('harina');
    expect(titulos[1].textContent).toContain('sal');
  });

  it('cada card tiene Editar en primary y Eliminar en danger', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const botones: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('ion-card ion-button'));
    const editar = botones.find((b) => b.textContent?.includes('Editar'));
    const eliminar = botones.find((b) => b.textContent?.includes('Eliminar'));

    expect(editar?.getAttribute('color')).toBe('primary');
    expect(editar?.getAttribute('href')).toBe('/admin/ingredientes/1/editar');
    expect(eliminar?.getAttribute('color')).toBe('danger');
    expect(eliminar?.getAttribute('title')).toBe('harina');
  });
});
