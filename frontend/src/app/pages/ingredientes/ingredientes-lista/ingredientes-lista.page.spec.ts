import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { IngredientesListaPage } from './ingredientes-lista.page';
import { IngredientesService } from '../../../services/api/ingredientes.service';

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
          useValue: { getAll: () => Promise.resolve([]) },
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
});
