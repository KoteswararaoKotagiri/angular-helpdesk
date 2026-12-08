import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TicketTone } from '../../models/ticket-list.models';

// Shows how a ticket stands against its deadline. All values come from the ticket
// (due date, time used and SLA state are worked out by the server).
@Component({
  selector: 'app-ticket-sla-widget',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './sla-widget.component.html',
  styleUrl: './sla-widget.component.scss'
})
export class SlaWidgetComponent {
  @Input() label = '';
  @Input() tone: TicketTone = 'neutral';
  @Input() percent = 0;
  @Input() dueDate?: string | null;
  @Input() resolvedOn?: string | null;
}
