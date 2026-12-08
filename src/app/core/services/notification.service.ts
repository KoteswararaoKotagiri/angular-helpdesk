import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, map } from 'rxjs';
import { RealtimeNotification } from '../../api/notification.api';
import { SignalrService } from './signalr.service';

export interface HelpdeskNotification {
  icon: string;
  tone: 'red' | 'blue' | 'amber' | 'green';
  text: string;
  receivedAt: Date;
  unread: boolean;
  ticketId?: string;
}

// What the API sends with every live event (see TicketController.Payload).
interface TicketEventPayload {
  ticketId?: string;
  ticketNumber?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly notificationsSubject = new BehaviorSubject<HelpdeskNotification[]>([]);
  private readonly ticketChangedSubject = new Subject<string>();

  readonly notifications$ = this.notificationsSubject.asObservable();

  readonly hasUnread$: Observable<boolean> = this.notifications$.pipe(
    map((notifications) => notifications.some((notification) => notification.unread))
  );

  // Emits a ticket id whenever someone else changes that ticket, so open screens can reload it.
  readonly ticketChanged$ = this.ticketChangedSubject.asObservable();

  constructor(private readonly signalrService: SignalrService) {
    this.signalrService.notifications$.subscribe((notification) => this.addRealtimeNotification(notification));
  }

  startRealtime(): void {
    // Live updates are a bonus: if the connection fails, the app still works with manual refresh.
    this.signalrService.start().catch(() => undefined);
  }

  stopRealtime(): void {
    this.signalrService.stop().catch(() => undefined);
    this.notificationsSubject.next([]);
  }

  markAllRead(): void {
    this.notificationsSubject.next(this.notificationsSubject.value.map((notification) => ({ ...notification, unread: false })));
  }

  private addRealtimeNotification(notification: RealtimeNotification): void {
    // "Connected" is only a handshake message, not something to show the user.
    if (notification.event === 'Connected') {
      return;
    }

    const payload = (notification.payload ?? {}) as TicketEventPayload;

    this.notificationsSubject.next([
      {
        ...this.look(notification.event),
        text: payload.message ?? `Ticket ${payload.ticketNumber ?? ''} was updated.`,
        receivedAt: notification.receivedAt,
        unread: true,
        ticketId: payload.ticketId
      },
      ...this.notificationsSubject.value
    ]);

    if (payload.ticketId) {
      this.ticketChangedSubject.next(payload.ticketId);
    }
  }

  private look(event: RealtimeNotification['event']): Pick<HelpdeskNotification, 'icon' | 'tone'> {
    switch (event) {
      case 'TicketAssigned':
        return { icon: 'person_add', tone: 'blue' };
      case 'CommentAdded':
        return { icon: 'chat_bubble', tone: 'amber' };
      default:
        return { icon: 'confirmation_number', tone: 'green' };
    }
  }
}
