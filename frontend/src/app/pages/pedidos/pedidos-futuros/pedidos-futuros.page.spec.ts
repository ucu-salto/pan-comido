import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidosFuturosPage } from './pedidos-futuros.page';

describe('PedidosFuturosPage', () => {
  let component: PedidosFuturosPage;
  let fixture: ComponentFixture<PedidosFuturosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidosFuturosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
