import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IngredientesCrearPage } from './ingredientes-crear.page';
import { IngredientesService } from '../../../services/api/ingredientes.service';

describe('IngredientesCrearPage', () => {
  let component: IngredientesCrearPage;
  let fixture: ComponentFixture<IngredientesCrearPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredientesCrearPage],
      providers: [
        provideRouter([]),
        {
          provide: IngredientesService,
          useValue: {
            create: async () => ({ id_ingrediente: 1, nombre: 'Harina' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredientesCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
