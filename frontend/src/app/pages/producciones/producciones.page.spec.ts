import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProduccionesPage } from './producciones.page';

describe('ProduccionesPage', () => {
  let component: ProduccionesPage;
  let fixture: ComponentFixture<ProduccionesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProduccionesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
