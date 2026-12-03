import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { IngredientesEditarPage } from './ingredientes-editar.page';
import { IngredientesService } from '../../../services/api/ingredientes.service';

describe('IngredientesEditarPage', () => {
  let component: IngredientesEditarPage;
  let fixture: ComponentFixture<IngredientesEditarPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredientesEditarPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id: '1' }) },
          },
        },
        {
          provide: IngredientesService,
          useValue: {
            getById: async () => ({ id_ingrediente: 1, nombre: 'Harina' }),
            update: async () => ({ id_ingrediente: 1, nombre: 'Harina' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredientesEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
