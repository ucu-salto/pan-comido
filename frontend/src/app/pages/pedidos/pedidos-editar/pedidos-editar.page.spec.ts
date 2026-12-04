import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PedidosEditarPage } from './pedidos-editar.page';

describe('PedidosEditarPage', () => {
  let component: PedidosEditarPage;
  let fixture: ComponentFixture<PedidosEditarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PedidosEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
