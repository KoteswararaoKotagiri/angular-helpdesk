import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { toApiError } from './api-error';
import { AdminOverview, BackgroundJob, EmailSettingsView } from './dtos';

// Calls used only by the admin screens: overview numbers, background jobs, email set-up.
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api`;

  getOverview(): Observable<AdminOverview> {
    return this.http.get<AdminOverview>(`${this.baseUrl}/dashboard/admin-overview`).pipe(this.handle());
  }

  getJobs(): Observable<BackgroundJob[]> {
    return this.http.get<BackgroundJob[]>(`${this.baseUrl}/jobs`).pipe(this.handle());
  }

  runJob(jobId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/jobs/${encodeURIComponent(jobId)}/run`, {}).pipe(this.handle());
  }

  getEmailSettings(): Observable<EmailSettingsView> {
    return this.http.get<EmailSettingsView>(`${this.baseUrl}/settings/email`).pipe(this.handle());
  }

  // Sends a test email to the signed-in admin.
  sendTestEmail(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/settings/email/test`, {}).pipe(this.handle());
  }

  private handle<T>() {
    return catchError<T, Observable<never>>((error: unknown) => throwError(() => toApiError(error)));
  }
}
