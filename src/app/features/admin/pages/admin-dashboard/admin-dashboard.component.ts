import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AdminApi } from '../../../../api/admin.api';
import { SlaApi } from '../../../../api/sla.api';
import { AdminOverview, SlaPerformanceResponse } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { AdminMetric } from '../../models/admin.models';
import { AdminHeaderComponent } from '../../ui/admin-header/admin-header.component';

interface MasterLink {
  label: string;
  count: number;
  route: string;
}

// The admin overview. Every number on it is counted by the API from the database.
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, AdminHeaderComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent {
  private readonly adminApi = inject(AdminApi);
  private readonly slaApi = inject(SlaApi);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  overview?: AdminOverview;
  metrics: AdminMetric[] = [];
  masterLinks: MasterLink[] = [];

  isLoading = true;
  error: string | null = null;

  constructor() {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.error = null;

    forkJoin({ overview: this.adminApi.getOverview(), sla: this.slaApi.getPerformance() })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: ({ overview, sla }) => {
          this.overview = overview;
          this.metrics = this.toMetrics(overview, sla);
          this.masterLinks = this.toMasterLinks(overview);
        },
        error: (error: unknown) => (this.error = this.errorHandler.userMessage(error))
      });
  }

  private toMetrics(overview: AdminOverview, sla: SlaPerformanceResponse): AdminMetric[] {
    return [
      { label: 'Users', value: String(overview.totalUsers), icon: 'group', tone: 'blue', meta: `${overview.activeUsers} active` },
      { label: 'Tickets', value: String(overview.totalTickets), icon: 'confirmation_number', tone: 'purple', meta: `${overview.activeTickets} not finished` },
      { label: 'Unassigned', value: String(overview.unassignedTickets), icon: 'person_off', tone: 'amber', meta: 'waiting for an engineer' },
      { label: 'Overdue', value: String(overview.overdueTickets), icon: 'timer_off', tone: 'red', meta: 'past their due date' },
      { label: 'SLA met', value: `${sla.compliancePercent}%`, icon: 'verified', tone: 'green', meta: `last ${sla.windowDays} days` }
    ];
  }

  private toMasterLinks(overview: AdminOverview): MasterLink[] {
    return [
      { label: 'Roles', count: overview.roles, route: '/admin/roles' },
      { label: 'Departments', count: overview.departments, route: '/admin/departments' },
      { label: 'Categories', count: overview.categories, route: '/admin/categories' },
      { label: 'Priorities', count: overview.priorities, route: '/admin/priorities' },
      { label: 'Statuses', count: overview.statuses, route: '/admin/statuses' }
    ];
  }
}
