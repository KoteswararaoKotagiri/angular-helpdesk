import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TicketDto } from '../../../../api/dtos';
import { SlaView, slaView } from '../../models/ticket-list.models';
import { PriorityChipComponent } from '../priority-chip/priority-chip.component';
import { SlaWidgetComponent } from '../sla-widget/sla-widget.component';
import { StatusChipComponent } from '../status-chip/status-chip.component';

// The facts about a ticket, shown beside the conversation.
@Component({
  selector: 'app-metadata-panel',
  standalone: true,
  imports: [CommonModule, PriorityChipComponent, SlaWidgetComponent, StatusChipComponent],
  templateUrl: './metadata-panel.component.html',
  styleUrl: './metadata-panel.component.scss'
})
export class MetadataPanelComponent {
  @Input({ required: true }) ticket!: TicketDto;

  get sla(): SlaView {
    return slaView(this.ticket);
  }
}
