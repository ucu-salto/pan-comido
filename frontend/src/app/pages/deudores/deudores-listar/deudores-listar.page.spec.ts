import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { DeudoresListarPage } from './deudores-listar.page';

describe('DeudoresListarPage', () => {
  let component: DeudoresListarPage;
  let fixture: ComponentFixture<DeudoresListarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DeudoresListarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
