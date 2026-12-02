import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetAllPage } from './get-all.page';

describe('GetAllPage', () => {
  let component: GetAllPage;
  let fixture: ComponentFixture<GetAllPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GetAllPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
