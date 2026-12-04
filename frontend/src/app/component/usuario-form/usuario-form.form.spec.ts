import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuarioFormForm } from './usuario-form.form';

describe('UsuarioFormForm', () => {
  let component: UsuarioFormForm;
  let fixture: ComponentFixture<UsuarioFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioFormForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
