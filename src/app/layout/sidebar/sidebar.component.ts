import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { CurrentUserService } from '../../core/auth/current-user.service';
import { Roles, StaffRoles } from '../../core/constants';
import { initials } from '../../shared/utils';
import { environment } from '../../../environments/environment';

interface SidebarNavItem {
  label: string;
  icon: string;
  route: string;
  // Who sees the link. Empty = everyone. The routes are guarded the same way (app.routes.ts).
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [AsyncPipe, MatIconModule, MatTooltipModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  private readonly currentUserService = inject(CurrentUserService);

  readonly appName = environment.appName;

  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() closeMobile = new EventEmitter<void>();

  private readonly allNavItems: SidebarNavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Tickets', icon: 'confirmation_number', route: '/tickets' },
    { label: 'SLA', icon: 'schedule', route: '/sla', roles: StaffRoles },
    { label: 'My profile', icon: 'account_circle', route: '/profile' },
    { label: 'Admin', icon: 'settings', route: '/admin', roles: [Roles.Admin] }
  ];

  // The signed-in user, with the links their role may use.
  readonly view$ = this.currentUserService.currentUser$.pipe(
    map((user) => {
      const roles = user?.roles ?? [];
      return {
        name: user?.fullName ?? '',
        initials: initials(user?.fullName),
        role: roles[0] ?? '',
        navItems: this.allNavItems.filter((item) => !item.roles || item.roles.some((role) => roles.includes(role)))
      };
    })
  );
}
