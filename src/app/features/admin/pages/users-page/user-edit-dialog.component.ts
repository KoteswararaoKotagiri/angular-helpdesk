import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin, of } from 'rxjs';
import { MasterApi } from '../../../../api/master.api';
import { SettingsApi, passwordProblem } from '../../../../api/settings.api';
import { UserApi } from '../../../../api/user.api';
import { ClientSettings, DepartmentDto, RoleDto } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

export interface UserEditDialogData {
  // The user to edit. Leave it out to add a new user.
  userId?: string;
}

// Add or edit a user. Roles, departments and the password rule all come from the API.
// Closes with true after a successful save.
@Component({
  selector: 'app-user-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isNew ? 'Add user' : 'Edit user' }}</h2>
    <mat-dialog-content>
      <div class="loading" *ngIf="isLoading"><mat-spinner [diameter]="28"></mat-spinner></div>

      <form *ngIf="!isLoading" class="form" (ngSubmit)="save()" #form="ngForm" id="user-form">
        <mat-form-field appearance="outline">
          <mat-label>First name</mat-label>
          <input matInput name="firstName" [(ngModel)]="firstName" maxlength="100" required />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Last name</mat-label>
          <input matInput name="lastName" [(ngModel)]="lastName" maxlength="100" required />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" name="email" [(ngModel)]="email" maxlength="256" required email />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Role</mat-label>
          <mat-select name="roleId" [(ngModel)]="roleId" required>
            <mat-option *ngFor="let role of roles" [value]="role.id">{{ role.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Department</mat-label>
          <mat-select name="departmentId" [(ngModel)]="departmentId" required>
            <mat-option *ngFor="let dept of departments" [value]="dept.id">{{ dept.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="with-hint" *ngIf="isNew">
          <mat-label>Password</mat-label>
          <input matInput type="password" name="password" [(ngModel)]="password" autocomplete="new-password" required />
          <mat-hint [class.hint-bad]="!!passwordError">{{ passwordPolicy?.description }}</mat-hint>
        </mat-form-field>

        <mat-slide-toggle *ngIf="!isNew" name="isActive" [(ngModel)]="isActive">Active</mat-slide-toggle>

        <p class="error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
      </form>

      <p class="error" role="alert" *ngIf="isLoading === false && loadFailed">{{ errorMessage }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false">Cancel</button>
      <button mat-flat-button color="primary" type="button" (click)="save()" [disabled]="isLoading || isSaving || loadFailed || !canSave">
        {{ isSaving ? 'Saving…' : isNew ? 'Add user' : 'Save changes' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `.form { display: flex; flex-direction: column; gap: 10px; min-width: 320px; padding-top: 6px; }
     .with-hint { margin-bottom: 16px; }
     .hint-bad { color: var(--red-text); }
     .loading { display: flex; justify-content: center; padding: 24px; }
     .error { background: var(--red-bg); border-radius: 8px; color: var(--red-text); font-size: 13px; margin: 0; padding: 9px 12px; }`
  ]
})
export class UserEditDialogComponent implements OnInit {
  private readonly userApi = inject(UserApi);
  private readonly masterApi = inject(MasterApi);
  private readonly settingsApi = inject(SettingsApi);
  private readonly errorHandler = inject(ErrorHandlerService);

  readonly isNew: boolean;

  firstName = '';
  lastName = '';
  email = '';
  roleId = '';
  departmentId = '';
  isActive = true;
  password = '';

  private originalRoleId = '';

  roles: RoleDto[] = [];
  departments: DepartmentDto[] = [];
  passwordPolicy?: ClientSettings['passwordPolicy'];

  isLoading = true;
  loadFailed = false;
  isSaving = false;
  errorMessage = '';

  constructor(
    public readonly dialogRef: MatDialogRef<UserEditDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) private readonly data: UserEditDialogData
  ) {
    this.isNew = !data.userId;
  }

  // The rule text once the typed password breaks it; null while it is fine or still empty.
  get passwordError(): string | null {
    return this.password && this.passwordPolicy ? passwordProblem(this.password, this.passwordPolicy) : null;
  }

  get canSave(): boolean {
    const filled = !!this.firstName.trim() && !!this.lastName.trim() && !!this.email.trim() && !!this.roleId && !!this.departmentId;
    return filled && (!this.isNew || (!!this.password && !this.passwordError));
  }

  ngOnInit(): void {
    forkJoin({
      user: this.data.userId ? this.userApi.getUser(this.data.userId) : of(null),
      roles: this.masterApi.getRoles(),
      departments: this.masterApi.getDepartments(),
      settings: this.settingsApi.clientSettings$
    }).subscribe({
      next: ({ user, roles, departments, settings }) => {
        this.roles = roles;
        this.departments = departments;
        this.passwordPolicy = settings.passwordPolicy;

        if (user) {
          this.firstName = user.firstName;
          this.lastName = user.lastName;
          this.email = user.email;
          this.roleId = user.roleId;
          this.departmentId = user.departmentId;
          this.isActive = user.isActive;
          this.originalRoleId = user.roleId;
        }

        this.isLoading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = this.errorHandler.userMessage(error);
        this.loadFailed = true;
        this.isLoading = false;
      }
    });
  }

  save(): void {
    if (!this.canSave) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    if (!this.data.userId) {
      this.userApi
        .createUser({
          firstName: this.firstName,
          lastName: this.lastName,
          email: this.email,
          password: this.password,
          roleId: this.roleId,
          departmentId: this.departmentId
        })
        .subscribe({
          next: () => this.dialogRef.close(true),
          error: (error: unknown) => this.fail(error)
        });
      return;
    }

    const id = this.data.userId;
    const roleChanged = this.roleId !== this.originalRoleId;

    this.userApi
      .updateUser(id, {
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        departmentId: this.departmentId,
        isActive: this.isActive
      })
      .subscribe({
        next: () => {
          if (roleChanged) {
            this.userApi.changeRole(id, this.roleId).subscribe({
              next: () => this.dialogRef.close(true),
              error: (error: unknown) => this.fail(error)
            });
          } else {
            this.dialogRef.close(true);
          }
        },
        error: (error: unknown) => this.fail(error)
      });
  }

  private fail(error: unknown): void {
    this.isSaving = false;
    this.errorMessage = this.errorHandler.userMessage(error);
  }
}
