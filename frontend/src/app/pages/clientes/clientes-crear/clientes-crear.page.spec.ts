import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { ClientesCrearPage } from './clientes-crear.page';

describe('ClientesCrearPage', () => {
  let component: ClientesCrearPage;
  let fixture: ComponentFixture<ClientesCrearPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesCrearPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});