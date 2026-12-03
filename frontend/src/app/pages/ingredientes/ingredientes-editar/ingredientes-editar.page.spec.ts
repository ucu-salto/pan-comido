import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IngredientesEditarPage } from './ingredientes-editar.page';

describe('IngredientesEditarPage', () => {
  let component: IngredientesEditarPage;
  let fixture: ComponentFixture<IngredientesEditarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(IngredientesEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
