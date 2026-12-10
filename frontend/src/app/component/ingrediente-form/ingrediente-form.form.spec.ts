import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { IngredienteInput } from '../../models/ingredientes.model';

import { IngredienteFormComponent } from './ingrediente-form.form';

describe('IngredienteFormComponent', () => {
  let component: IngredienteFormComponent;
  let fixture: ComponentFixture<IngredienteFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngredienteFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IngredienteFormComponent);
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

  it('el campo usa todos los tamaños de ion-col', () => {
    const col: HTMLElement = fixture.nativeElement.querySelector('ion-input').closest('ion-col');

    expect(col.getAttribute('size')).toBe('12');
    for (const tamaño of ['size-sm', 'size-md', 'size-lg', 'size-xl']) {
      expect(col.hasAttribute(tamaño)).toBe(true);
    }
  });

  it('marca el campo como inválido y tocado para que Ionic lo pinte de rojo', () => {
    component.ingredienteForm.nombre().value.set('');
    component.ingredienteForm.nombre().markAsTouched();
    fixture.detectChanges();

    const ionInput: HTMLElement = fixture.nativeElement.querySelector('ion-input');
    expect(ionInput.classList).toContain('ion-invalid');
    expect(ionInput.classList).toContain('ion-touched');
  });

  it('mientras guarda deshabilita el botón Guardar', () => {
    fixture.componentRef.setInput('guardando', true);
    fixture.detectChanges();

    const botones: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('ion-button'));
    const guardar = botones.find((b) => b.getAttribute('type') === 'submit') as HTMLElement & { disabled: boolean };
    expect(guardar.disabled).toBe(true);
    expect(guardar.textContent).toContain('Guardando...');
  });
});
