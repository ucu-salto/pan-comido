import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Crear } from './crear-producciones.page';

describe('CrearProduccionesComponent', () => {
  let component: Crear;
  let fixture: ComponentFixture<Crear>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Crear);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
