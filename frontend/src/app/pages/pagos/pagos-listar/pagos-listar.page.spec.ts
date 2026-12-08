import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { PagosListarPage } from './pagos-listar.page';

describe('PagosListarPage', () => {
  let component: PagosListarPage;
  let fixture: ComponentFixture<PagosListarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PagosListarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
