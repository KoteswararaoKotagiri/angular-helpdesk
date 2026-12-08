import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize, forkJoin, of, catchError } from 'rxjs';
import { DashboardApi } from '../../../../api/dashboard.api';
import { SlaApi } from '../../../../api/sla.api';
import {
  ActivityResponse,
  DashboardChartsResponse,
  DashboardStatsResponse,
  RecentTicketResponse,
  SlaPerformanceResponse,
  SlaTicketResponse
} from '../../../../api/dtos';
import { CurrentUserService } from '../../../../core/auth/current-user.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { PriorityChipComponent } from '../../../tickets/ui/priority-chip/priority-chip.component';
import { StatusChipComponent } from '../../../tickets/ui/status-chip/status-chip.component';
import {
  ActivityItem,
  ChartWidgetModel,
  DashboardAction,
  DashboardTone,
  NotificationItem,
  SlaItem,
  StatCardModel
} from '../../models/dashboard.models';
import { ActivityFeedComponent } from '../../ui/activity-feed/activity-feed.component';
import { ChartWidgetComponent } from '../../ui/chart-widget/chart-widget.component';
import { DashboardCardComponent } from '../../ui/dashboard-card/dashboard-card.component';
import { DashboardHeaderComponent } from '../../ui/dashboard-header/dashboard-header.component';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { NotificationWidgetComponent } from '../../ui/notification-widget/notification-widget.component';
import { QuickActionsComponent } from '../../ui/quick-actions/quick-actions.component';
import { SlaWidgetComponent } from '../../ui/sla-widget/sla-widget.component';
import { StatCardComponent } from '../../ui/stat-card/stat-card.component';

// The home screen. Every number, chart and list is loaded from the API and covers only the
// tickets the signed-in user may see: an Employee gets figures for their own tickets, an Admin for all.
@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ActivityFeedComponent,
    ChartWidgetComponent,
    DashboardCardComponent,
    DashboardHeaderComponent,
    EmptyStateComponent,
    LoadingStateComponent,
    NotificationWidgetComponent,
    PriorityChipComponent,
    QuickActionsComponent,
    SlaWidgetComponent,
    StatCardComponent,
    StatusChipComponent
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent {
  private readonly dashboardApi = inject(DashboardApi);
  private readonly slaApi = inject(SlaApi);
  private readonly currentUser = inject(CurrentUserService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  // SLA figures are for support staff; the API refuses them to everyone else.
  readonly isStaff = this.currentUser.isStaff;

  readonly greeting = this.buildGreeting();
  readonly todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  readonly quickActions: DashboardAction[] = this.buildQuickActions();

  isLoading = false;
  error: string | null = null;

  stats: StatCardModel[] = [];
  charts: ChartWidgetModel[] = [];
  slaItems: SlaItem[] = [];
  activities: ActivityItem[] = [];
  notifications: NotificationItem[] = [];
  tickets: RecentTicketResponse[] = [];

  constructor() {
    this.loadDashboard();

    // Someone changed a ticket: bring the figures up to date.
    this.notificationService.ticketChanged$
      .pipe(debounceTime(1000), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadDashboard());
  }

  get hasData(): boolean {
    return this.stats.length > 0 || this.tickets.length > 0 || this.charts.length > 0;
  }

  refresh(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.isLoading = true;
    this.error = null;

    forkJoin({
      stats: this.dashboardApi.getStats().pipe(catchError(() => of(null))),
      charts: this.dashboardApi.getCharts().pipe(catchError(() => of(null))),
      activity: this.dashboardApi.getActivity().pipe(catchError(() => of([] as ActivityResponse[]))),
      recent: this.dashboardApi.getRecentTickets().pipe(catchError(() => of([] as RecentTicketResponse[]))),
      performance: this.isStaff ? this.slaApi.getPerformance().pipe(catchError(() => of(null))) : of(null),
      overdue: this.isStaff ? this.slaApi.getOverdue().pipe(catchError(() => of([] as SlaTicketResponse[]))) : of([] as SlaTicketResponse[]),
      near: this.isStaff ? this.slaApi.getNearBreach().pipe(catchError(() => of([] as SlaTicketResponse[]))) : of([] as SlaTicketResponse[])
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe((res) => {
        if (!res.stats && !res.charts) {
          this.error = 'The dashboard could not be loaded. Please check your connection and try again.';
          return;
        }

        this.stats = this.mapStats(res.stats);
        this.charts = this.mapCharts(res.charts);
        this.slaItems = this.mapPerformance(res.performance);
        this.activities = res.activity.map((item) => this.mapActivity(item));
        this.tickets = res.recent;
        this.notifications = this.buildNotifications(res.overdue, res.near);
      });
  }

  private buildGreeting(): string {
    const hour = new Date().getHours();
    const partOfDay = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const firstName = (this.currentUser.snapshot?.fullName ?? '').split(' ')[0];
    return firstName ? `${partOfDay}, ${firstName}` : partOfDay;
  }

  // Shortcuts to real screens. Which ones appear depends on the user's role.
  private buildQuickActions(): DashboardAction[] {
    const actions: DashboardAction[] = [
      { label: 'Raise a ticket', icon: 'add_circle', tone: 'accent', meta: 'Ask the support team for help', route: '/tickets/new' },
      { label: 'View tickets', icon: 'confirmation_number', tone: 'blue', meta: 'See status and updates', route: '/tickets' }
    ];

    if (this.currentUser.isStaff) {
      actions.push({ label: 'SLA overview', icon: 'schedule', tone: 'green', meta: 'Deadlines and overdue tickets', route: '/sla' });
    }

    if (this.currentUser.isAdmin) {
      actions.push({ label: 'Manage users', icon: 'manage_accounts', tone: 'amber', meta: 'Roles and access', route: '/admin/users' });
    }

    return actions;
  }

  private mapStats(stats: DashboardStatsResponse | null): StatCardModel[] {
    if (!stats) {
      return [];
    }

    const finished = stats.totalTickets - stats.activeTickets;

    return [
      { label: 'All tickets', value: String(stats.totalTickets), icon: 'confirmation_number', tone: 'blue', change: `${finished} finished`, changeDirection: 'neutral' },
      { label: 'Active', value: String(stats.activeTickets), icon: 'sync', tone: 'amber', change: 'Not finished yet', changeDirection: 'neutral' },
      { label: 'Unassigned', value: String(stats.unassignedTickets), icon: 'person_off', tone: stats.unassignedTickets > 0 ? 'amber' : 'green', change: stats.unassignedTickets > 0 ? 'Waiting for an engineer' : 'Everything is picked up', changeDirection: 'neutral' },
      { label: 'Overdue', value: String(stats.slaBreaches), icon: 'gpp_maybe', tone: stats.slaBreaches > 0 ? 'red' : 'green', change: stats.slaBreaches > 0 ? 'Past their due date' : 'Nothing is overdue', changeDirection: stats.slaBreaches > 0 ? 'down' : 'up' }
    ];
  }

  // The status and priority charts are drawn with the colours set in the master data.
  private mapCharts(charts: DashboardChartsResponse | null): ChartWidgetModel[] {
    if (!charts) {
      return [];
    }

    return [
      { title: 'Tickets by status', subtitle: 'Now', type: 'bar', series: charts.ticketsByStatus },
      { title: 'Tickets by priority', subtitle: 'Now', type: 'donut', series: charts.ticketsByPriority },
      { title: 'Tickets raised', subtitle: 'Last 7 days', type: 'line', series: charts.weeklyTrend }
    ];
  }

  private mapPerformance(performance: SlaPerformanceResponse | null): SlaItem[] {
    if (!performance) {
      return [];
    }

    const total = performance.totalEvaluated || 1;
    const pct = (value: number): number => Math.round((value / total) * 100);

    return [
      { label: 'Finished on time', percent: Math.round(performance.compliancePercent), tone: 'green', meta: `last ${performance.windowDays} days` },
      { label: 'On track', percent: pct(performance.onTrack), tone: 'green', meta: `${performance.onTrack} tickets` },
      { label: 'Due soon', percent: pct(performance.atRisk), tone: 'amber', meta: `${performance.atRisk} tickets` },
      { label: 'Late', percent: pct(performance.breached), tone: 'red', meta: `${performance.breached} tickets` }
    ];
  }

  private mapActivity(item: ActivityResponse): ActivityItem {
    return {
      actor: item.userName || undefined,
      text: item.description,
      ticketId: item.ticketId,
      ticketNumber: item.ticketNumber,
      time: this.relativeTime(item.timestamp),
      icon: this.activityIcon(item.activityType),
      tone: this.activityTone(item.activityType)
    };
  }

  private buildNotifications(overdue: SlaTicketResponse[], near: SlaTicketResponse[]): NotificationItem[] {
    const late = overdue.slice(0, 4).map((ticket): NotificationItem => ({
      title: 'Overdue',
      description: `${ticket.ticketNumber} · ${ticket.title}`,
      time: `${this.duration(Math.abs(ticket.remainingMinutes))} late`,
      icon: 'gpp_bad',
      tone: 'red',
      ticketId: ticket.ticketId
    }));

    const soon = near.slice(0, 4).map((ticket): NotificationItem => ({
      title: 'Due soon',
      description: `${ticket.ticketNumber} · ${ticket.title}`,
      time: `${this.duration(Math.max(0, ticket.remainingMinutes))} left`,
      icon: 'warning',
      tone: 'amber',
      ticketId: ticket.ticketId
    }));

    return [...late, ...soon].slice(0, 6);
  }

  private activityIcon(type = ''): string {
    const value = type.toLowerCase();
    if (value.includes('created')) return 'confirmation_number';
    if (value.includes('assigned')) return 'person_add';
    if (value.includes('status')) return 'sync';
    if (value.includes('comment') || value.includes('note')) return 'chat_bubble';
    if (value.includes('attachment')) return 'attach_file';
    return 'bolt';
  }

  private activityTone(type = ''): DashboardTone {
    const value = type.toLowerCase();
    if (value.includes('created') || value.includes('assigned')) return 'blue';
    if (value.includes('status')) return 'green';
    if (value.includes('comment') || value.includes('note')) return 'amber';
    if (value.includes('attachment')) return 'purple';
    return 'neutral';
  }

  // Minutes as short text: "45 min", "3 h", "2 d".
  private duration(minutes: number): string {
    if (minutes < 60) return `${Math.round(minutes)} min`;
    if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h`;
    return `${Math.round(minutes / (60 * 24))} d`;
  }

  private relativeTime(timestamp: string): string {
    const then = new Date(timestamp).getTime();
    if (Number.isNaN(then)) return '';
    const diffSec = Math.max(0, Math.round((Date.now() - then) / 1000));
    if (diffSec < 60) return 'just now';
    return `${this.duration(diffSec / 60)} ago`;
  }
}
