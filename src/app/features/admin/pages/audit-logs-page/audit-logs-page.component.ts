import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { AuditLogApi } from '../../../../api/auditlog.api';
import { UserApi } from '../../../../api/user.api';
import { AuditLogItem, UserListItem } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

// Everything that was done to tickets: who, what, when. Newest first.
// The user and action filters are filled from the API.
@Component({
  selector: 'app-audit-logs-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './audit-logs-page.component.html',
  styleUrl: './audit-logs-page.component.scss'
})
export class AuditLogsPageComponent {
  private readonly auditApi = inject(AuditLogApi);
  private readonly userApi = inject(UserApi);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  logs: AuditLogItem[] = [];
  users: UserListItem[] = [];
  actions: string[] = [];

  totalCount = 0;
  pageNumber = 1;
  pageSize = 20;

  search = '';
  userId?: string;
  action?: string;
  fromDate = '';
  toDate = '';

  isLoading = false;
  error: string | null = null;

  constructor() {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.search = value;
        this.pageNumber = 1;
        this.load();
      });

    // Filter lists. If one fails the page still works; that filter is just empty.
    this.userApi
      .getUsers({ pageSize: 100, sortBy: 'name' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (result) => (this.users = result.items), error: () => undefined });

    this.auditApi
      .getActions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (actions) => (this.actions = actions), error: () => undefined });

    this.load();
  }

  onSearch(value: string): void {
    this.searchSubject.next(value);
  }

  applyFilters(): void {
    this.pageNumber = 1;
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageNumber = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.load();
  }

  private load(): void {
    this.isLoading = true;
    this.error = null;

    this.auditApi
      .getAuditLogs({
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        search: this.search || undefined,
        userId: this.userId,
        action: this.action,
        // The date boxes give local days; send them as exact moments so the server compares correctly.
        fromDate: this.fromDate ? new Date(`${this.fromDate}T00:00:00`).toISOString() : undefined,
        toDate: this.toDate ? new Date(`${this.toDate}T23:59:59`).toISOString() : undefined
      })
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (result) => {
          this.logs = result.items;
          this.totalCount = result.totalCount;
        },
        error: (e: unknown) => {
          this.logs = [];
          this.error = this.errorHandler.userMessage(e);
        }
      });
  }
}
