import { Component, inject } from '@angular/core';
import { IonToast } from '@ionic/angular';

import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-notification-toast',
  imports: [IonToast],
  templateUrl: './notification-toast.component.html',
})
export class NotificationToast {
  protected readonly service = inject(ErrorService);

  protected readonly buttons = [
    { text: 'Cerrar', role: 'cancel' },
    { text: 'Limpiar', handler: () => this.service.cleanNotifications() },
  ];
}