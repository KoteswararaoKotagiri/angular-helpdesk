import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { StatusOptionDto, TicketDto } from '../../../../api/dtos';
import { initials } from '../../../../shared/utils';
import { SlaView, slaView } from '../../models/ticket-list.models';
import { PriorityChipComponent } from '../priority-chip/priority-chip.component';
import { StatusChipComponent } from '../status-chip/status-chip.component';

// Top of the ticket screen: number, title, status, and the action buttons.
// A button is shown only when the API says the signed-in user may take that action.
@Component({
  selector: 'app-ticket-header',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatMenuModule, PriorityChipComponent, StatusChipComponent],
  templateUrl: './ticket-header.component.html',
  styleUrl: './ticket-header.component.scss'
})
export class TicketHeaderComponent {
  @Input({ required: true }) ticket!: TicketDto;
  @Input() isAdmin = false;

  // True while an action is being saved, so a button cannot be pressed twice.
  @Input() busy = false;

  @Output() assignRequested = new EventEmitter<void>();
  @Output() replyRequested = new EventEmitter<void>();
  @Output() statusSelected = new EventEmitter<StatusOptionDto>();

  get sla(): SlaView {
    return slaView(this.ticket);
  }

  get assigneeInitials(): string {
    return initials(this.ticket.assigneeName);
  }

  // An Admin picks the engineer; a Support Engineer can only take the ticket for themselves.
  get assignLabel(): string {
    if (!this.isAdmin) {
      return 'Assign to me';
    }

    return this.ticket.assignedToUserId ? 'Reassign' : 'Assign';
  }

  // The last step of the flow gets its own "Close ticket" button...
  get closeOption(): StatusOptionDto | undefined {
    return this.ticket.allowedNextStatuses.find((status) => status.isFinal);
  }

  // ...and every other step the user may take goes in the "Change status" menu.
  get moveOptions(): StatusOptionDto[] {
    return this.ticket.allowedNextStatuses.filter((status) => !status.isFinal);
  }
}
