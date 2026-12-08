import type { ComponentFixture} from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { PagosVerPage } from './pagos-ver.page';

describe('PagosVerPage', () => {
  let component: PagosVerPage;
  let fixture: ComponentFixture<PagosVerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PagosVerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
