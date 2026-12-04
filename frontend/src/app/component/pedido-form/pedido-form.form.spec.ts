import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidoFormForm } from './pedido-form.form';

describe('PedidoFormForm', () => {
  let component: PedidoFormForm;
  let fixture: ComponentFixture<PedidoFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidoFormForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
