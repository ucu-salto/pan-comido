import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Modificar } from './editar-producciones.page';

describe('EditarProduccionesComponent', () => {
  let component: Modificar;
  let fixture: ComponentFixture<Modificar>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Modificar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
