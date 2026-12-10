import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { IngredientesService } from '../../../services/api/ingredientes.service';

import { IngredientesVerPage } from './ingredientes-ver.page';

describe('IngredientesVerPage', () => {
  let component: IngredientesVerPage;
  let fixture: ComponentFixture<IngredientesVerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredientesVerPage],
      providers: [
        provideRouter([]),
        {
          provide: IngredientesService,
          useValue: {
            getById: async (id: number) => ({ id_ingrediente: id, nombre: 'sal' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredientesVerPage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id_ingrediente', '4');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra los datos del ingrediente de la ruta en una card', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('ion-card');
    expect(card.textContent).toContain('sal');
    expect(card.textContent).toContain('4');
  });

  it('tiene un botón para volver al listado', () => {
    const volver = fixture.nativeElement.querySelector('ion-button[href="/admin/ingredientes"]');

    expect(volver).toBeTruthy();
    expect(volver.textContent).toContain('Volver');
  });
});
