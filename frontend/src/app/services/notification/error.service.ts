import { HttpErrorResponse } from '@angular/common/http';
import { Service, signal } from '@angular/core';

import { type Notification, NOTIFICATION_TYPES } from '../../models/notifications';

@Service()
export class ErrorService {
  private readonly _notifications = signal<Notification[]>([]);
  public readonly notifications = this._notifications.asReadonly();

  public addNotification(noti_type: NOTIFICATION_TYPES, message: string): void {
    this._notifications.update((n) => [...n, { noti_type, message }]);
  }

  public delNotification(noti_idx: number): void {
    this._notifications.update((n) => n.filter((_, i) => i !== noti_idx));
  }

  public cleanNotifications(): void {
    this._notifications.set([]);
  }

  public addErrorFromError(error: Error): void {
    const message =
      error instanceof HttpErrorResponse ? (error.error?.message ?? error.message) : error.message;

    this.addNotification(NOTIFICATION_TYPES.ERROR, message);
  }
}