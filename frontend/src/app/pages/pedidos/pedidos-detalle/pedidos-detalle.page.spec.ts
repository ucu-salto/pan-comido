import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidosDetallePage } from './pedidos-detalle.page';

describe('PedidosDetallePage', () => {
  let component: PedidosDetallePage;
  let fixture: ComponentFixture<PedidosDetallePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidosDetallePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
