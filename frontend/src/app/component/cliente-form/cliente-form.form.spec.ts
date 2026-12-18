import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { Cliente } from '../../services/api/services/api/clientes.service';
import { ClienteFormComponent } from './cliente-form.form';

const clienteValido: Cliente = {
  id_cliente: 0,
  nombre: 'Ana',
  username: 'ana',
  email: 'ana@test.com',
  telefono: '099123456',
  saldo: 0,
  ultimo_pedido: null,
  ultimo_pago: null,
};

describe('ClienteFormForm', () => {
  let component: ClienteFormComponent;
  let fixture: ComponentFixture<ClienteFormComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClienteFormComponent);
    fixture.componentRef.setInput('clienteInicial', clienteValido);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  async function guardar(): Promise<Array<Cliente & { password?: string }>> {
    const emitidos: Array<Cliente & { password?: string }> = [];
    component.guardado.subscribe((cliente) => emitidos.push(cliente));
    await component.onSubmit();
    return emitidos;
  }

  function pedirPassword(password: string) {
    fixture.componentRef.setInput('pedirPassword', true);
    component.cliente.update((cliente) => ({ ...cliente, password }));
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('al editar no pide contraseña y no la manda', async () => {
    const emitidos = await guardar();

    expect(component.clienteForm.password().errors()).toEqual([]);
    expect(emitidos).toEqual([clienteValido]);
    expect('password' in emitidos[0]).toBe(false);
  });

  it('al registrar la contraseña es obligatoria y no deja guardar sin ella', async () => {
    pedirPassword('');

    expect(component.clienteForm.password().errors()[0].message).toBe('La contraseña es obligatoria');
    expect(await guardar()).toEqual([]);
  });

  it('al registrar rechaza contraseñas con letras o de menos de 4 números', async () => {
    for (const password of ['123', 'abcd', '12 34', '12a4']) {
      pedirPassword(password);

      expect(component.clienteForm.password().errors()[0].message).toBe('La contraseña debe tener al menos 4 números');
      expect(await guardar()).toEqual([]);
    }
  });

  it('al registrar con una contraseña válida la manda junto con el cliente', async () => {
    pedirPassword('1234');

    expect(await guardar()).toEqual([{ ...clienteValido, password: '1234' }]);
  });

  it('muestra el campo de contraseña solo al registrar', () => {
    expect(fixture.nativeElement.querySelector('#clientepassword')).toBeNull();

    fixture.componentRef.setInput('pedirPassword', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#clientepassword')).not.toBeNull();
  });
});
