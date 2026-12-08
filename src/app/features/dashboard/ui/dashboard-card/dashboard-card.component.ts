import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

// A titled box on the dashboard. Give actionLabel and actionLink together to show a link in the corner.
@Component({
  selector: 'app-dashboard-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './dashboard-card.component.html',
  styleUrl: './dashboard-card.component.scss'
})
export class DashboardCardComponent {
  @Input({ required: true }) title = '';
  @Input() eyebrow = '';
  @Input() actionLabel = '';
  @Input() actionLink = '';
  @Input() actionIcon = 'arrow_forward';
  @Input() flush = false;
}
