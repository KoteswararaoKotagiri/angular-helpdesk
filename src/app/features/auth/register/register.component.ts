import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthApi } from '../../../api/auth.api';
import { MasterApi } from '../../../api/master.api';
import { SettingsApi, passwordProblem } from '../../../api/settings.api';
import { ClientSettings, DepartmentDto } from '../../../api/dtos';
import { ErrorHandlerService } from '../../../core/services/error-handler.service';
import { environment } from '../../../../environments/environment';

// Self sign-up. There is no role to choose: every new account is an Employee,
// and only an admin can give someone a higher role afterwards.
// The department list and the password rule both come from the API.
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <section class="login-page" aria-labelledby="register-title">
      <form class="login-card" (ngSubmit)="submit()" #form="ngForm">
        <div class="login-logo">
          <div class="logo-mark">HD</div>
          <span>{{ appName }}</span>
        </div>

        <h1 id="register-title" class="login-title">Create your account</h1>
        <p class="login-subtitle">After you sign in you can raise and follow support tickets.</p>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>First name</mat-label>
          <input matInput name="firstName" [(ngModel)]="firstName" maxlength="100" autocomplete="given-name" required />
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>Last name</mat-label>
          <input matInput name="lastName" [(ngModel)]="lastName" maxlength="100" autocomplete="family-name" required />
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>Email</mat-label>
          <input matInput type="email" name="email" [(ngModel)]="email" maxlength="256" autocomplete="email" required email />
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>Department</mat-label>
          <mat-select name="departmentId" [(ngModel)]="departmentId" required>
            <mat-option *ngFor="let department of departments" [value]="department.id">{{ department.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field form-field--hint">
          <mat-label>Password</mat-label>
          <input matInput type="password" name="password" [(ngModel)]="password" autocomplete="new-password" required />
          <mat-hint [class.hint-bad]="!!passwordError">{{ passwordPolicy?.description }}</mat-hint>
        </mat-form-field>

        <p class="form-error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
        <p class="form-success" role="status" *ngIf="successMessage">{{ successMessage }}</p>

        <button class="sign-in-btn" mat-flat-button type="submit" [disabled]="form.invalid || !!passwordError || isSubmitting">
          {{ isSubmitting ? 'Creating account' : 'Create account' }}
        </button>

        <p class="security-note">Already have an account? <a routerLink="/auth/login">Sign in</a></p>
      </form>
    </section>
  `,
  styleUrl: '../login/login.component.scss'
})
export class RegisterComponent {
  private readonly authApi = inject(AuthApi);
  private readonly masterApi = inject(MasterApi);
  private readonly settingsApi = inject(SettingsApi);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly appName = environment.appName;

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  departmentId = '';

  departments: DepartmentDto[] = [];
  passwordPolicy?: ClientSettings['passwordPolicy'];

  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor() {
    const showError = (error: unknown) => (this.errorMessage = this.errorHandler.userMessage(error));

    this.masterApi
      .getDepartments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (departments) => (this.departments = departments), error: showError });

    this.settingsApi.clientSettings$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (settings) => (this.passwordPolicy = settings.passwordPolicy), error: showError });
  }

  // The rule text once the typed password breaks it; null while it is fine or still empty.
  get passwordError(): string | null {
    return this.password && this.passwordPolicy ? passwordProblem(this.password, this.passwordPolicy) : null;
  }

  submit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;

    this.authApi
      .register({
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        password: this.password,
        departmentId: this.departmentId
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isSubmitting = false))
      )
      .subscribe({
        next: () => {
          this.successMessage = 'Account created. Taking you to the sign-in page…';
          setTimeout(() => void this.router.navigateByUrl('/auth/login'), 1200);
        },
        error: (error: unknown) => (this.errorMessage = this.errorHandler.userMessage(error))
      });
  }
}
