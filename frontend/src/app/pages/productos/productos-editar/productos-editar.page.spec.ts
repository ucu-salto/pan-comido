import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductosEditarPage } from './productos-editar.page';
import { provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect } from 'vitest';

describe('ProductosEditarPage', () => {
  let component: ProductosEditarPage;
  let fixture: ComponentFixture<ProductosEditarPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ProductosEditarPage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id_producto', '1');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
