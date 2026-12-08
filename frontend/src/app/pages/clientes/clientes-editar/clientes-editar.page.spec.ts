import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { ClientesEditarPage } from './clientes-editar.page';

describe('ClientesEditarPage', () => {
  let component: ClientesEditarPage;
  let fixture: ComponentFixture<ClientesEditarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
