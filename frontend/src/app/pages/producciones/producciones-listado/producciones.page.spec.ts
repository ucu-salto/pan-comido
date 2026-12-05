import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProducciones } from './producciones.page';

describe('ProduccionesPage', () => {
  let component: ListarProducciones;
  let fixture: ComponentFixture<ListarProducciones>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarProducciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
