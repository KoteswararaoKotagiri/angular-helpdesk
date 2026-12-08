import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';
import { AdminApi } from '../../../../api/admin.api';
import { EmailSettingsView } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

// Shows how email is set up on the server (read from the API) and lets the admin send a test email.
// The values are changed in the server's appsettings.json, not here; passwords are never shown.
@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss'
})
export class SettingsPageComponent {
  private readonly adminApi = inject(AdminApi);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  settings?: EmailSettingsView;
  isLoading = true;
  error: string | null = null;

  isSendingTest = false;
  testMessage = '';
  testFailed = false;

  constructor() {
    this.adminApi
      .getEmailSettings()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (settings) => (this.settings = settings),
        error: (error: unknown) => (this.error = this.errorHandler.userMessage(error))
      });
  }

  sendTest(): void {
    this.isSendingTest = true;
    this.testMessage = '';

    this.adminApi
      .sendTestEmail()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isSendingTest = false))
      )
      .subscribe({
        next: (result) => {
          this.testFailed = false;
          this.testMessage = result.message;
        },
        error: (error: unknown) => {
          this.testFailed = true;
          this.testMessage = this.errorHandler.userMessage(error);
        }
      });
  }
}
