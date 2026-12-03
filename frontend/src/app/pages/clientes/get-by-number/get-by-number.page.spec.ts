import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetByNumberPage } from './get-by-number.page';

describe('GetByNumberPage', () => {
  let component: GetByNumberPage;
  let fixture: ComponentFixture<GetByNumberPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GetByNumberPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
