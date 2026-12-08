import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TicketPriorityDto, TicketStatusDto } from '../../../../api/dtos';
import { TicketScope } from '../../models/ticket-list.models';

// Filters for the ticket list. The status buttons and the priority menu are built from the
// master data lists that are passed in, so they always match what an admin has set up.
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './filter-bar.component.html',
  styleUrl: './filter-bar.component.scss'
})
export class FilterBarComponent {
  @Input() statuses: TicketStatusDto[] = [];
  @Input() priorities: TicketPriorityDto[] = [];
  @Input() selectedStatusId?: string;
  @Input() selectedPriorityId?: string;
  @Input() scope: TicketScope = 'all';

  // "Assigned to me" and "Unassigned" only make sense for support staff.
  @Input() showScope = false;

  @Output() statusSelected = new EventEmitter<string | undefined>();
  @Output() prioritySelected = new EventEmitter<string | undefined>();
  @Output() scopeSelected = new EventEmitter<TicketScope>();
  @Output() resetSelected = new EventEmitter<void>();

  get selectedPriorityName(): string | undefined {
    return this.priorities.find((priority) => priority.id === this.selectedPriorityId)?.name;
  }

  // Clicking the active scope button again switches the filter off.
  toggleScope(scope: TicketScope): void {
    this.scopeSelected.emit(this.scope === scope ? 'all' : scope);
  }
}
