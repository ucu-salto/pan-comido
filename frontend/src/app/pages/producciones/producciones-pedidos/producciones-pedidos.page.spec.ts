import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProduccionesPedidosPage } from './producciones-pedidos.page';

describe('ProduccionesPedidosPage', () => {
  let component: ProduccionesPedidosPage;
  let fixture: ComponentFixture<ProduccionesPedidosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProduccionesPedidosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
