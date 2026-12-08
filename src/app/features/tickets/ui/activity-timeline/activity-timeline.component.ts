import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TicketHistoryItemDto } from '../../../../api/dtos';
import { TicketTone } from '../../models/ticket-list.models';

interface ActionLook {
  icon: string;
  tone: TicketTone;
}

// Icon and colour for each kind of history line. The action names are the ones the API
// stores (TicketActions in the backend). An action not listed here still shows, with a plain icon.
const ACTION_LOOKS: Record<string, ActionLook> = {
  'Ticket Created': { icon: 'add_circle', tone: 'blue' },
  'Ticket Assigned': { icon: 'person_add', tone: 'purple' },
  'Status Changed': { icon: 'sync_alt', tone: 'green' },
  'Comment Added': { icon: 'chat_bubble', tone: 'blue' },
  'Internal Note Added': { icon: 'lock', tone: 'amber' },
  'Attachment Uploaded': { icon: 'attach_file', tone: 'neutral' }
};

const DEFAULT_LOOK: ActionLook = { icon: 'history', tone: 'neutral' };

// Everything that happened to a ticket: who did what, and when. Read from the API (audit log).
@Component({
  selector: 'app-activity-timeline',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './activity-timeline.component.html',
  styleUrl: './activity-timeline.component.scss'
})
export class ActivityTimelineComponent {
  @Input({ required: true }) items: TicketHistoryItemDto[] = [];

  look(action: string): ActionLook {
    return ACTION_LOOKS[action] ?? DEFAULT_LOOK;
  }
}
