import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { DashboardAction } from '../../models/dashboard.models';
import { DashboardCardComponent } from '../dashboard-card/dashboard-card.component';

// Shortcuts to other screens. Each one is a link.
@Component({
  selector: 'app-quick-actions',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, DashboardCardComponent],
  templateUrl: './quick-actions.component.html',
  styleUrl: './quick-actions.component.scss'
})
export class QuickActionsComponent {
  @Input({ required: true }) actions: DashboardAction[] = [];
}
