import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProduccionPedidosPage } from './producciones-pedidos.page';

describe('ProduccionesPedidosPage', () => {
  let component: ProduccionPedidosPage;
  let fixture: ComponentFixture<ProduccionPedidosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProduccionPedidosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
