import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductosVerPage } from './productos-ver.page';
import { provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect } from 'vitest';

describe('ProductosVerPage', () => {
  let component: ProductosVerPage;
  let fixture: ComponentFixture<ProductosVerPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ProductosVerPage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id_producto', '1');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
