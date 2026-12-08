import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { AsyncPipe, DOCUMENT } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUserService } from '../../core/auth/current-user.service';
import { initials } from '../../shared/utils';
import { environment } from '../../../environments/environment';

// Page title shown in the top bar, by the first part of the address.
const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  tickets: 'Tickets',
  sla: 'SLA',
  profile: 'My profile',
  admin: 'Admin'
};

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    AsyncPipe,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatToolbarModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly currentUserService = inject(CurrentUserService);

  readonly appName = environment.appName;

  @Input() hasUnreadNotifications = false;
  @Output() sidebarToggle = new EventEmitter<void>();
  @Output() mobileMenuOpen = new EventEmitter<void>();
  @Output() notificationsToggle = new EventEmitter<void>();

  readonly pageTitle$ = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map((event) => this.resolveTitle(event.urlAfterRedirects)),
    startWith(this.resolveTitle(this.router.url))
  );

  readonly userInitials$ = this.currentUserService.currentUser$.pipe(map((user) => initials(user?.fullName)));

  isDarkTheme = false;

  ngOnInit(): void {
    this.isDarkTheme = this.document.documentElement.getAttribute('data-theme') === 'dark';
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    const theme = this.isDarkTheme ? 'dark' : 'light';
    this.document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('helpdesk-theme', theme);
  }

  // Search from anywhere: opens the ticket list filtered by the text.
  searchTickets(input: HTMLInputElement): void {
    const search = input.value.trim();
    if (!search) {
      return;
    }

    void this.router.navigate(['/tickets'], { queryParams: { search } });
    input.value = '';
  }

  logout(): void {
    this.authService.logout();
  }

  private resolveTitle(url: string): string {
    const firstSegment = url.split(/[/?#]/).filter(Boolean)[0] ?? '';
    return PAGE_TITLES[firstSegment] ?? 'HelpDesk';
  }
}
