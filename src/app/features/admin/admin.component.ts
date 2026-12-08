import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AdminNavItem } from './models/admin.models';

// The admin area: a menu on the left and the chosen admin screen on the right.
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent {
  readonly navItems: AdminNavItem[] = [
    { label: 'Overview', route: '/admin/dashboard', icon: 'space_dashboard' },
    { label: 'Users', route: '/admin/users', icon: 'group' },
    { label: 'Roles', route: '/admin/roles', icon: 'admin_panel_settings' },
    { label: 'Departments', route: '/admin/departments', icon: 'business' },
    { label: 'Categories', route: '/admin/categories', icon: 'category' },
    { label: 'Priorities', route: '/admin/priorities', icon: 'flag' },
    { label: 'Statuses', route: '/admin/statuses', icon: 'rule' },
    { label: 'Audit logs', route: '/admin/audit-logs', icon: 'history' },
    { label: 'Background jobs', route: '/admin/jobs', icon: 'schedule_send' },
    { label: 'Email settings', route: '/admin/settings', icon: 'mail' }
  ];
}
