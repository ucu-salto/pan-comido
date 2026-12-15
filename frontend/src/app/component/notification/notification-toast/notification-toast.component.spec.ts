import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationToast } from './notification-toast.component';

describe('NotificationToastComponent', () => {
  let component: NotificationToast;
  let fixture: ComponentFixture<NotificationToast>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NotificationToast);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
