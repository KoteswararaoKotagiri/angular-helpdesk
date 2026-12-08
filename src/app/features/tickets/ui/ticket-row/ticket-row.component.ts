import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { TicketDto } from '../../../../api/dtos';
import { initials } from '../../../../shared/utils';
import { SlaView, slaView } from '../../models/ticket-list.models';
import { PriorityChipComponent } from '../priority-chip/priority-chip.component';
import { StatusChipComponent } from '../status-chip/status-chip.component';

// One ticket in the list. The whole row is a link to the ticket.
@Component({
  selector: 'app-ticket-row',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatProgressBarModule, PriorityChipComponent, StatusChipComponent],
  templateUrl: './ticket-row.component.html',
  styleUrl: './ticket-row.component.scss'
})
export class TicketRowComponent {
  @Input({ required: true }) ticket!: TicketDto;

  get assigneeInitials(): string {
    return initials(this.ticket.assigneeName);
  }

  get sla(): SlaView {
    return slaView(this.ticket);
  }
}
