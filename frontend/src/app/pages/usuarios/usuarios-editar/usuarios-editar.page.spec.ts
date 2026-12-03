import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuariosEditarPage } from './usuarios-editar.page';

describe('UsuariosEditarPage', () => {
  let component: UsuariosEditarPage;
  let fixture: ComponentFixture<UsuariosEditarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuariosEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
