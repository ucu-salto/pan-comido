import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IngredientesCrearPage } from './ingredientes-crear.page';

describe('IngredientesCrearPage', () => {
  let component: IngredientesCrearPage;
  let fixture: ComponentFixture<IngredientesCrearPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(IngredientesCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
