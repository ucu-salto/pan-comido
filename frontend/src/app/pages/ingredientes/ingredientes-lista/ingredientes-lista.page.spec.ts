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

  it('links to the create ingredient form from the header', () => {
    const createButton = fixture.nativeElement.querySelector(
      'ion-button[href="/admin/ingredientes/crear"]',
    );

    expect(createButton).toBeTruthy();
    expect(createButton.textContent).toContain('Nuevo');
  });

  it('renders every ingredient returned by the service', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('ion-card');
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('harina');
    expect(cards[1].textContent).toContain('sal');
  });
});
