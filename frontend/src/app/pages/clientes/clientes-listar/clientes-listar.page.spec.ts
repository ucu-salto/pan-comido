import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { ClientesListarPage } from './clientes-listar.page';

describe('ClientesListarPage', () => {
  let component: ClientesListarPage;
  let fixture: ComponentFixture<ClientesListarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesListarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
