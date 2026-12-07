import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { PagosEditarPage } from './pagos-editar.page';

describe('PagosEditarPage', () => {
  let component: PagosEditarPage;
  let fixture: ComponentFixture<PagosEditarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PagosEditarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
