import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { UsuarioInput } from '../../models/usuarios-models';

import { UsuarioFormForm } from './usuario-form.form';

// Formulario vacío: los campos quedan sin completar
const usuarioVacio = { nombre: '', username: '', email: '', rol: '' } as unknown as UsuarioInput;

const usuarioValido: UsuarioInput = {
  nombre: 'Ana',
  username: 'ana',
  email: 'ana@test.com',
  rol: 'RECEPCION',
};

describe('UsuarioFormForm', () => {
  let component: UsuarioFormForm;
  let fixture: ComponentFixture<UsuarioFormForm>;

  function crear(usuarioInicial: UsuarioInput) {
    fixture = TestBed.createComponent(UsuarioFormForm);
    fixture.componentRef.setInput('usuarioInicial', usuarioInicial);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    crear(usuarioVacio);
    expect(component).toBeTruthy();
  });

  describe('mensajes de validación', () => {
    beforeEach(() => crear(usuarioVacio));

    it('muestra en español que los campos son obligatorios', () => {
      const form = component.usuarioForm;

      expect(form.nombre().errors()[0].message).toBe('El nombre es obligatorio');
      expect(form.username().errors()[0].message).toBe('El nombre de usuario es obligatorio');
      expect(form.email().errors()[0].message).toBe('El correo electrónico es obligatorio');
      expect(form.rol().errors()[0].message).toBe('El rol es obligatorio');
    });

    it('avisa en español cuando el correo electrónico no es válido', () => {
      component.usuarioModel.update((usuario) => ({ ...usuario, email: 'esto-no-es-un-correo' }));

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

  describe('contraseña', () => {
    beforeEach(() => crear(usuarioValido));

    function guardar(): UsuarioInput[] {
      const emitidos: UsuarioInput[] = [];
      component.guardar.subscribe((usuario) => emitidos.push(usuario));
      component.emitGuardar(new Event('submit') as SubmitEvent);
      return emitidos;
    }

    function pedirPassword(password: string) {
      fixture.componentRef.setInput('pedirPassword', true);
      component.usuarioModel.update((usuario) => ({ ...usuario, password }));
    }

    it('al editar no pide contraseña y no la manda', () => {
      const emitidos = guardar();

      expect(component.usuarioForm.password().errors()).toEqual([]);
      expect(emitidos).toEqual([usuarioValido]);
      expect('password' in emitidos[0]).toBe(false);
    });

    it('al crear la contraseña es obligatoria y no deja guardar sin ella', () => {
      pedirPassword('');

      expect(component.usuarioForm.password().errors()[0].message).toBe('La contraseña es obligatoria');
      expect(guardar()).toEqual([]);
    });

    it('al crear rechaza contraseñas con letras o de menos de 4 números', () => {
      for (const password of ['123', 'abcd', '12 34', '12a4']) {
        pedirPassword(password);

        expect(component.usuarioForm.password().errors()[0].message).toBe('La contraseña debe tener al menos 4 números');
        expect(guardar()).toEqual([]);
      }
    });

    it('al crear con una contraseña válida la manda junto con el usuario', () => {
      pedirPassword('1234');

      const emitidos = guardar();

      expect(component.usuarioForm.password().errors()).toEqual([]);
      expect(emitidos).toEqual([{ ...usuarioValido, password: '1234' }]);
    });

    it('muestra el campo de contraseña solo al crear', () => {
      expect(fixture.nativeElement.querySelector('#password_usuario')).toBeNull();

      fixture.componentRef.setInput('pedirPassword', true);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('#password_usuario')).not.toBeNull();
    });
  });
});