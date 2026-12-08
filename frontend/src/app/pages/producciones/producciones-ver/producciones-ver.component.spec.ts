import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerProducciones } from './producciones-ver.component';

describe('ProduccionesVerComponent', () => {
  let component: VerProducciones;
  let fixture: ComponentFixture<VerProducciones>;

  beforeEach(() => {
    fixture = TestBed.createComponent(VerProducciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
