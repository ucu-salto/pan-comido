import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductosCrearPage } from './productos-crear.page';
import { provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect } from 'vitest';

describe('ProductosCrearPage', () => {
  let component: ProductosCrearPage;
  let fixture: ComponentFixture<ProductosCrearPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ProductosCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
