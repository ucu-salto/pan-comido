import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetByIdPage } from './get-by-id.page';

describe('GetByIdPage', () => {
  let component: GetByIdPage;
  let fixture: ComponentFixture<GetByIdPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GetByIdPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
