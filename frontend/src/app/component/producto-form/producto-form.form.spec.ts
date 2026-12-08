import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoFormForm } from './producto-form.form';

describe('ProductoFormForm', () => {
  let component: ProductoFormForm;
  let fixture: ComponentFixture<ProductoFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductoFormForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('productoInicial', {
      nombre: '',
      descripcion: null,
      peso_masa_pronta: null,
      peso_unitario: null,
      precio_unitario: null,
      cantidad_por_lata: null,
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
