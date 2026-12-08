import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { HelpdeskNotification, NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './notification-panel.component.html',
  styleUrl: './notification-panel.component.scss'
})
export class NotificationPanelComponent {
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  @Input() isOpen = false;
  @Output() closed = new EventEmitter<void>();

  readonly notifications$ = this.notificationService.notifications$;

  markAllRead(): void {
    this.notificationService.markAllRead();
  }

  // Clicking a notification opens the ticket it is about.
  open(notification: HelpdeskNotification): void {
    if (notification.ticketId) {
      void this.router.navigate(['/tickets', notification.ticketId]);
    }

    this.closed.emit();
  }
}
