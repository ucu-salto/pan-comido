import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { ClienteFormForm } from './cliente-form.form';

describe('ClienteFormForm', () => {
  let component: ClienteFormForm;
  let fixture: ComponentFixture<ClienteFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClienteFormForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
