import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { AdminApi } from '../../../../api/admin.api';
import { BackgroundJob } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

// The recurring background jobs as the server reports them: schedule, last run, next run.
// "Run now" starts a job straight away.
@Component({
  selector: 'app-jobs-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './jobs-page.component.html',
  styleUrl: './jobs-page.component.scss'
})
export class JobsPageComponent {
  private readonly adminApi = inject(AdminApi);
  private readonly snackBar = inject(MatSnackBar);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  jobs: BackgroundJob[] = [];
  isLoading = true;
  error: string | null = null;

  // Id of the job being started, so its button can show it.
  startingJobId: string | null = null;

  constructor() {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.error = null;

    this.adminApi
      .getJobs()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (jobs) => (this.jobs = jobs),
        error: (error: unknown) => (this.error = this.errorHandler.userMessage(error))
      });
  }

  runNow(job: BackgroundJob): void {
    this.startingJobId = job.id;

    this.adminApi
      .runJob(job.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.startingJobId = null))
      )
      .subscribe({
        next: (result) => {
          this.snackBar.open(result.message, 'OK', { duration: 3500 });
          // Give the job a moment to run, then show its new "last run".
          setTimeout(() => this.load(), 2500);
        },
        error: (error: unknown) => this.snackBar.open(this.errorHandler.userMessage(error), 'OK', { duration: 7000 })
      });
  }
}
