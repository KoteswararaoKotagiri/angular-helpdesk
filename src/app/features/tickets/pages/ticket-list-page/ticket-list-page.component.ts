import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, distinctUntilChanged, forkJoin, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardApi } from '../../../../api/dashboard.api';
import { MasterApi } from '../../../../api/master.api';
import { TicketApi } from '../../../../api/ticket.api';
import { DashboardStatsResponse, TicketDto, TicketPriorityDto, TicketStatusDto } from '../../../../api/dtos';
import { CurrentUserService } from '../../../../core/auth/current-user.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';
import { FilterBarComponent } from '../../ui/filter-bar/filter-bar.component';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { PaginationBarComponent } from '../../ui/pagination-bar/pagination-bar.component';
import { TicketTableComponent } from '../../ui/ticket-table/ticket-table.component';
import { TicketToolbarComponent } from '../../ui/ticket-toolbar/ticket-toolbar.component';
import { TicketMetric, TicketScope } from '../../models/ticket-list.models';

// The ticket list. Which tickets appear is decided by the API from the signed-in user's role:
// an Employee sees their own, a Support Engineer sees theirs plus unassigned ones, an Admin sees all.
@Component({
  selector: 'app-ticket-list-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, EmptyStateComponent, FilterBarComponent, LoadingStateComponent, PaginationBarComponent, TicketTableComponent, TicketToolbarComponent],
  templateUrl: './ticket-list-page.component.html',
  styleUrl: './ticket-list-page.component.scss'
})
export class TicketListPageComponent {
  private readonly ticketApi = inject(TicketApi);
  private readonly masterApi = inject(MasterApi);
  private readonly dashboardApi = inject(DashboardApi);
  private readonly route = inject(ActivatedRoute);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  readonly isStaff = inject(CurrentUserService).isStaff;

  isLoading = false;
  error: string | null = null;

  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 1;

  search = '';
  selectedStatusId?: string;
  selectedPriorityId?: string;
  scope: TicketScope = 'all';

  // Filled from the master data, so statuses and priorities an admin adds show up here by themselves.
  statuses: TicketStatusDto[] = [];
  priorities: TicketPriorityDto[] = [];

  metrics: TicketMetric[] = [];
  tickets: TicketDto[] = [];

  constructor() {
    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe((search) => {
      this.search = search;
      this.pageNumber = 1;
      this.loadTickets();
    });

    // The search box in the top bar opens this page with ?search=...
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.search = params.get('search') ?? '';
      this.pageNumber = 1;
      this.loadTickets();
    });

    // Someone else changed a ticket: bring the list and the numbers up to date.
    this.notifications.ticketChanged$.pipe(debounceTime(500), takeUntilDestroyed(this.destroyRef)).subscribe(() => this.refresh());

    this.loadFilters();
    this.loadMetrics();
  }

  get hasFilters(): boolean {
    return !!this.search || !!this.selectedStatusId || !!this.selectedPriorityId || this.scope !== 'all';
  }

  get paginationLabel(): string {
    const start = this.totalCount === 0 ? 0 : (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(this.pageNumber * this.pageSize, this.totalCount);
    return `Showing ${start}-${end} of ${this.totalCount} tickets`;
  }

  onSearchChange(search: string): void {
    this.searchSubject.next(search);
  }

  onStatusSelected(statusId: string | undefined): void {
    this.selectedStatusId = statusId;
    this.pageNumber = 1;
    this.loadTickets();
  }

  onPrioritySelected(priorityId: string | undefined): void {
    this.selectedPriorityId = priorityId;
    this.pageNumber = 1;
    this.loadTickets();
  }

  onScopeSelected(scope: TicketScope): void {
    this.scope = scope;
    this.pageNumber = 1;
    this.loadTickets();
  }

  resetFilters(): void {
    this.selectedStatusId = undefined;
    this.selectedPriorityId = undefined;
    this.scope = 'all';
    this.search = '';
    this.pageNumber = 1;
    this.loadTickets();
  }

  changePage(pageNumber: number): void {
    this.pageNumber = pageNumber;
    this.loadTickets();
  }

  refresh(): void {
    this.loadTickets();
    this.loadMetrics();
  }

  private loadFilters(): void {
    forkJoin({
      statuses: this.masterApi.getTicketStatuses(),
      priorities: this.masterApi.getTicketPriorities()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ statuses, priorities }) => {
          this.statuses = statuses;
          this.priorities = priorities;
        },
        error: (error: unknown) => (this.error = this.errorHandler.userMessage(error))
      });
  }

  // The tiles above the list: real counts over every ticket the user may see, not just this page.
  private loadMetrics(): void {
    this.dashboardApi
      .getStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (stats) => (this.metrics = this.toMetrics(stats)),
        // The list still works without the tiles, so a failure here is not shown as an error.
        error: () => (this.metrics = [])
      });
  }

  private toMetrics(stats: DashboardStatsResponse): TicketMetric[] {
    return [
      { label: 'Total', value: stats.totalTickets, tone: 'blue' },
      { label: 'Active', value: stats.activeTickets, tone: 'blue' },
      { label: 'Unassigned', value: stats.unassignedTickets, tone: 'amber' },
      { label: 'Overdue', value: stats.slaBreaches, tone: 'red' }
    ];
  }

  private loadTickets(): void {
    this.isLoading = true;
    this.error = null;

    this.ticketApi
      .getTickets({
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        search: this.search,
        statusId: this.selectedStatusId,
        priorityId: this.selectedPriorityId,
        assignedToMe: this.scope === 'mine',
        unassigned: this.scope === 'unassigned'
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.tickets = response.items;
          this.totalCount = response.totalCount;
          this.totalPages = Math.max(1, response.totalPages);
          this.isLoading = false;
        },
        error: (error: unknown) => {
          this.tickets = [];
          this.totalCount = 0;
          this.error = this.errorHandler.userMessage(error);
          this.isLoading = false;
        }
      });
  }
}
