import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { UsuarioInput } from '../../models/usuarios-models';

import { UsuarioFormForm } from './usuario-form.form';

// Formulario vacío: los cinco campos quedan sin completar
const usuarioVacio = { nombre: '', username: '', email: '', rol: '' } as unknown as UsuarioInput;

describe('UsuarioFormForm', () => {
  let component: UsuarioFormForm;
  let fixture: ComponentFixture<UsuarioFormForm>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioFormForm);
    fixture.componentRef.setInput('usuarioInicial', usuarioVacio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra en español que los campos son obligatorios', () => {
    const form = component.usuarioForm;

    expect(form.nombre().errors()[0].message).toBe('El nombre es obligatorio');
    expect(form.username().errors()[0].message).toBe('El nombre de usuario es obligatorio');
    expect(form.email().errors()[0].message).toBe('El correo electrónico es obligatorio');
    expect(form.rol().errors()[0].message).toBe('El rol es obligatorio');
  });

  it('avisa en español cuando el correo electrónico no es válido', () => {
    component.usuarioModel.set({ ...usuarioVacio, email: 'esto-no-es-un-correo' });

    const errores = component.usuarioForm.email().errors();

    expect(errores.length).toBe(1);
    expect(errores[0].message).toBe('Ingresá un correo electrónico válido');
  });

  it('no deja mensajes en inglés', () => {
    const mensajes = [
      component.usuarioForm.nombre(),
      component.usuarioForm.username(),
      component.usuarioForm.email(),
      component.usuarioForm.rol(),
    ].flatMap((campo) => campo.errors().map((error) => error.message ?? ''));

    expect(mensajes.length).toBe(4);
    for (const mensaje of mensajes) {
      expect(mensaje).not.toMatch(/required/i);
    }
  });
});
