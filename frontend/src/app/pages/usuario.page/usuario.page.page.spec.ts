import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuarioPagePage } from './usuario.page.page';

describe('UsuarioPagePage', () => {
  let component: UsuarioPagePage;
  let fixture: ComponentFixture<UsuarioPagePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioPagePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
