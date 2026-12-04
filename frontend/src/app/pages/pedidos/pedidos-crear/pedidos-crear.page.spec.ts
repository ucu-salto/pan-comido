import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidosCrearPage } from './pedidos-crear.page';

describe('PedidosCrearPage', () => {
  let component: PedidosCrearPage;
  let fixture: ComponentFixture<PedidosCrearPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidosCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
