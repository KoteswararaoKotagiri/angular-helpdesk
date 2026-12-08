import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

// Top of the dashboard: greeting, today's date and the main shortcut.
// Extra buttons (for example Refresh) can be placed inside the tag.
@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './dashboard-header.component.html',
  styleUrl: './dashboard-header.component.scss'
})
export class DashboardHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
}
