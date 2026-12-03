import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IngredientesListaPage } from './ingredientes-lista.page';

describe('IngredientesListaPage', () => {
  let component: IngredientesListaPage;
  let fixture: ComponentFixture<IngredientesListaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(IngredientesListaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
