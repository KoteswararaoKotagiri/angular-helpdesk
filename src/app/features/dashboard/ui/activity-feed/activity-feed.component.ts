import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ActivityItem } from '../../models/dashboard.models';
import { DashboardCardComponent } from '../dashboard-card/dashboard-card.component';

// The latest things that happened on tickets (from the ticket history). Each line links to its ticket.
@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, DashboardCardComponent],
  templateUrl: './activity-feed.component.html',
  styleUrl: './activity-feed.component.scss'
})
export class ActivityFeedComponent {
  @Input({ required: true }) activities: ActivityItem[] = [];
}
