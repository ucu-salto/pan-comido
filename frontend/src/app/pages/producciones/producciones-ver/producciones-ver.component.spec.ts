import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProduccionesVerComponent } from './producciones-ver.component';

describe('ProduccionesVerComponent', () => {
  let component: ProduccionesVerComponent;
  let fixture: ComponentFixture<ProduccionesVerComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProduccionesVerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
