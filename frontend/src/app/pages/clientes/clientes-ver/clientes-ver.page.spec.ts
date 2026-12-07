import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { ClientesVerPage } from './clientes-ver.page';

describe('ClientesVerPage', () => {
  let component: ClientesVerPage;
  let fixture: ComponentFixture<ClientesVerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientesVerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
