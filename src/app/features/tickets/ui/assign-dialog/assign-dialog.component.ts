import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { TicketApi } from '../../../../api/ticket.api';
import { AssigneeDto } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

export interface AssignDialogData {
  ticketNumber: string;
  currentAssigneeId?: string | null;
}

// Lets an admin pick the Support Engineer for a ticket. The list comes from the API
// (active users with the Support Engineer role). Closes with the chosen user id.
@Component({
  selector: 'app-assign-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatProgressSpinnerModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Assign {{ data.ticketNumber }}</h2>
    <mat-dialog-content>
      <div class="loading" *ngIf="isLoading"><mat-spinner [diameter]="28"></mat-spinner></div>

      <p class="error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>

      <p *ngIf="!isLoading && !errorMessage && assignees.length === 0">
        There are no active Support Engineers yet. An admin can add one under Admin &gt; Users.
      </p>

      <mat-form-field appearance="outline" class="field" *ngIf="assignees.length">
        <mat-label>Support Engineer</mat-label>
        <mat-select [(ngModel)]="selectedId">
          <mat-option *ngFor="let assignee of assignees" [value]="assignee.id">{{ assignee.fullName }}</mat-option>
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="undefined">Cancel</button>
      <button mat-flat-button color="primary" type="button" [disabled]="!selectedId || selectedId === data.currentAssigneeId" [mat-dialog-close]="selectedId">
        Assign
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `.field { margin-top: 6px; min-width: 300px; width: 100%; }
     .loading { display: flex; justify-content: center; padding: 20px; }
     .error { color: var(--red-text); }`
  ]
})
export class AssignDialogComponent implements OnInit {
  private readonly ticketApi = inject(TicketApi);
  private readonly errorHandler = inject(ErrorHandlerService);

  assignees: AssigneeDto[] = [];
  selectedId = '';
  isLoading = true;
  errorMessage = '';

  constructor(
    public readonly dialogRef: MatDialogRef<AssignDialogComponent, string | undefined>,
    @Inject(MAT_DIALOG_DATA) public readonly data: AssignDialogData
  ) {}

  ngOnInit(): void {
    this.selectedId = this.data.currentAssigneeId ?? '';

    this.ticketApi.getAssignees().subscribe({
      next: (assignees) => {
        this.assignees = assignees;
        this.isLoading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = this.errorHandler.userMessage(error);
        this.isLoading = false;
      }
    });
  }
}
