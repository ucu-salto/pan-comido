import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { IngredienteInput } from '../../models/ingredientes.model';

import { IngredienteFormForm } from './ingrediente-form.form';

describe('IngredienteFormForm', () => {
  let component: IngredienteFormForm;
  let fixture: ComponentFixture<IngredienteFormForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredienteFormForm],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredienteFormForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('ingredienteInicial', { nombre: 'harina' });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('carga el ingrediente inicial en el formulario', () => {
    expect(component.ingredienteForm.nombre().value()).toBe('harina');
  });

  it('el nombre vacío o con solo espacios es inválido', () => {
    component.ingredienteForm.nombre().value.set('');
    expect(component.ingredienteForm.nombre().invalid()).toBe(true);

    component.ingredienteForm.nombre().value.set('   ');
    expect(component.ingredienteForm.nombre().invalid()).toBe(true);
  });

  it('al guardar emite el nombre sin espacios sobrantes', () => {
    const emitidos: IngredienteInput[] = [];
    component.guardar.subscribe((valor) => emitidos.push(valor));

    component.ingredienteForm.nombre().value.set('  harina 000  ');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

    return fixture.whenStable().then(() => {
      expect(emitidos).toEqual([{ nombre: 'harina 000' }]);
    });
  });

  it('muestra el mensaje de error que recibe', () => {
    fixture.componentRef.setInput('mensajeError', 'No se pudo guardar');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No se pudo guardar');
  });

  it('al cancelar emite el evento cancelar', () => {
    let cancelado = false;
    component.cancelar.subscribe(() => (cancelado = true));

    const botones: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('ion-button'));
    botones.find((b) => b.textContent?.includes('Cancelar'))?.click();

    expect(cancelado).toBe(true);
  });
});
