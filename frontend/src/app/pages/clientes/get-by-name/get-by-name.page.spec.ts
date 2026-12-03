import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetByNamePage } from './get-by-name.page';

describe('GetByNamePage', () => {
  let component: GetByNamePage;
  let fixture: ComponentFixture<GetByNamePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GetByNamePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
