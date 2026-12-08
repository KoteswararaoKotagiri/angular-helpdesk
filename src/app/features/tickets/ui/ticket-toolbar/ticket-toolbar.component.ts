import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { TicketMetric } from '../../models/ticket-list.models';

@Component({
  selector: 'app-ticket-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './ticket-toolbar.component.html',
  styleUrl: './ticket-toolbar.component.scss'
})
export class TicketToolbarComponent {
  // Real counts from the API (see TicketListPageComponent.loadMetrics).
  @Input() metrics: TicketMetric[] = [];
  @Input() search = '';
  @Output() searchChange = new EventEmitter<string>();
  @Output() refreshed = new EventEmitter<void>();
}
