import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { finalize } from 'rxjs';
import { MasterApi } from '../../../../api/master.api';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { MasterConfig, MasterField, MasterRow } from './master-data.config';

export interface MasterEditDialogData {
  config: MasterConfig;
  // The row to edit, or null to add a new one.
  row: MasterRow | null;
}

// Add / edit form for any master list. The inputs are built from the list's field definitions.
// Closes with true after a successful save.
@Component({
  selector: 'app-master-edit-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title>{{ data.row ? 'Edit' : 'Add' }} {{ data.config.singular }}</h2>

    <mat-dialog-content>
      <form class="form" (ngSubmit)="save()" #form="ngForm" id="master-form">
        <ng-container *ngFor="let field of data.config.fields" [ngSwitch]="field.type">
          <mat-form-field appearance="outline" *ngSwitchCase="'text'">
            <mat-label>{{ field.label }}</mat-label>
            <input matInput [name]="field.key" [(ngModel)]="model[field.key]" [required]="!!field.required" [attr.maxlength]="field.maxLength ?? null" [disabled]="isLocked(field)" />
            <mat-hint *ngIf="field.hint">{{ field.hint }}</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" *ngSwitchCase="'textarea'">
            <mat-label>{{ field.label }}</mat-label>
            <textarea matInput rows="3" [name]="field.key" [(ngModel)]="model[field.key]" [required]="!!field.required" [attr.maxlength]="field.maxLength ?? null" [disabled]="isLocked(field)"></textarea>
            <mat-hint *ngIf="field.hint">{{ field.hint }}</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" *ngSwitchCase="'number'">
            <mat-label>{{ field.label }}</mat-label>
            <input matInput type="number" [name]="field.key" [(ngModel)]="model[field.key]" [required]="!!field.required" [min]="field.min ?? null" [max]="field.max ?? null" [disabled]="isLocked(field)" />
            <mat-hint *ngIf="field.hint">{{ field.hint }}</mat-hint>
          </mat-form-field>

          <label class="color" *ngSwitchCase="'color'">
            <span>{{ field.label }}</span>
            <input type="color" [name]="field.key" [(ngModel)]="model[field.key]" [disabled]="isLocked(field)" />
            <code>{{ model[field.key] }}</code>
          </label>

          <div class="toggle" *ngSwitchCase="'toggle'">
            <mat-slide-toggle [name]="field.key" [(ngModel)]="model[field.key]" [disabled]="isLocked(field)">{{ field.label }}</mat-slide-toggle>
            <small *ngIf="field.hint">{{ field.hint }}</small>
          </div>
        </ng-container>

        <p class="error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false">Cancel</button>
      <button mat-flat-button color="primary" type="submit" form="master-form" [disabled]="form.invalid || isSaving">
        {{ isSaving ? 'Saving…' : 'Save' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `.form { display: flex; flex-direction: column; gap: 14px; min-width: 320px; padding-top: 6px; }
     .color { align-items: center; display: flex; gap: 12px; }
     .color span { color: var(--text2); font-size: 13px; min-width: 70px; }
     .color input { background: none; border: 0.5px solid var(--border-strong); border-radius: 6px; height: 34px; padding: 2px; width: 56px; }
     .color code { color: var(--text3); font-size: 12px; }
     .toggle { display: flex; flex-direction: column; gap: 2px; }
     .toggle small { color: var(--text3); font-size: 12px; }
     .error { background: var(--red-bg); border-radius: 8px; color: var(--red-text); font-size: 13px; margin: 0; padding: 9px 12px; }`
  ]
})
export class MasterEditDialogComponent {
  private readonly masterApi = inject(MasterApi);
  private readonly errorHandler = inject(ErrorHandlerService);

  // The values being edited, one entry per field.
  model: Record<string, unknown> = {};

  isSaving = false;
  errorMessage = '';

  constructor(
    public readonly dialogRef: MatDialogRef<MasterEditDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public readonly data: MasterEditDialogData
  ) {
    for (const field of data.config.fields) {
      this.model[field.key] = data.row ? data.row[field.key] ?? field.initial : field.initial;
    }
  }

  // Some values of built-in rows cannot be changed (the API refuses them too).
  isLocked(field: MasterField): boolean {
    return !!field.lockedForSystem && !!this.data.row?.isSystem;
  }

  save(): void {
    this.isSaving = true;
    this.errorMessage = '';

    const list = this.data.config.list(this.masterApi);
    const request = this.data.row ? list.update(this.data.row.id, this.model) : list.create(this.model);

    request.pipe(finalize(() => (this.isSaving = false))).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: unknown) => (this.errorMessage = this.errorHandler.userMessage(error))
    });
  }
}
