import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { MasterApi } from '../../../../api/master.api';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MASTER_CONFIGS, MasterConfig, MasterRow } from './master-data.config';
import { MasterEditDialogComponent, MasterEditDialogData } from './master-edit-dialog.component';

// One screen for all five master lists (roles, departments, categories, priorities, statuses).
// Which list it shows comes from the route (data.master); the rows always come from the API.
@Component({
  selector: 'app-master-data-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, MatTooltipModule],
  templateUrl: './master-data-page.component.html',
  styleUrl: './master-data-page.component.scss'
})
export class MasterDataPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly masterApi = inject(MasterApi);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  config!: MasterConfig;
  rows: MasterRow[] = [];
  isLoading = true;
  error: string | null = null;

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.config = MASTER_CONFIGS[data['master'] as string];
      this.load();
    });
  }

  // Name column, one column per configured field, the usage count, and the action buttons.
  get gridColumns(): string {
    return `minmax(180px, 1.6fr) repeat(${this.config.columns.length - 1}, minmax(90px, 1fr)) 90px 96px`;
  }

  // A cell value as text (used where the template needs a string, e.g. the colour swatch).
  text(row: MasterRow, key: string): string {
    return String(row[key] ?? '');
  }

  canEdit(row: MasterRow): boolean {
    return !row.isSystem || this.config.systemRowsEditable;
  }

  canDelete(row: MasterRow): boolean {
    return !row.isSystem;
  }

  add(): void {
    this.openForm(null);
  }

  edit(row: MasterRow): void {
    this.openForm(row);
  }

  remove(row: MasterRow): void {
    const data: ConfirmDialogData = {
      title: `Delete ${this.config.singular}`,
      message: `Delete "${row.name}"? It will no longer be offered in dropdowns. Existing records keep showing it.`,
      confirmLabel: 'Delete',
      tone: 'warn'
    };

    this.dialog
      .open(ConfirmDialogComponent, { data, width: '400px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.config
          .list(this.masterApi)
          .remove(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.toast(`"${row.name}" deleted.`);
              this.load();
            },
            // For example "3 user(s) have this role. Give them another role first."
            error: (error: unknown) => this.toast(this.errorHandler.userMessage(error), true)
          });
      });
  }

  load(): void {
    this.isLoading = true;
    this.error = null;

    this.config
      .list(this.masterApi)
      .list(true)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (rows) => (this.rows = rows),
        error: (error: unknown) => {
          this.rows = [];
          this.error = this.errorHandler.userMessage(error);
        }
      });
  }

  private openForm(row: MasterRow | null): void {
    this.dialog
      .open<MasterEditDialogComponent, MasterEditDialogData, boolean>(MasterEditDialogComponent, {
        data: { config: this.config, row },
        width: '460px'
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.toast(row ? 'Changes saved.' : `New ${this.config.singular} added.`);
          this.load();
        }
      });
  }

  private toast(message: string, isError = false): void {
    this.snackBar.open(message, 'OK', { duration: isError ? 7000 : 3500 });
  }
}
