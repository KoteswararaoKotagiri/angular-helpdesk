import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

// Shown when the ticket list is empty: either the filters match nothing, or there are no tickets yet.
@Component({
  selector: 'app-ticket-empty-state',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {
  // True when a search or filter is switched on.
  @Input() filtered = false;
  @Output() cleared = new EventEmitter<void>();
}
