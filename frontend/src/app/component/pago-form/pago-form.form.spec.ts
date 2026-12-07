import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagoFormForm } from './pago-form.form';

describe('PagoFormForm', () => {
  let component: PagoFormForm;
  let fixture: ComponentFixture<PagoFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PagoFormForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
