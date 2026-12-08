import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MasterApi } from '../../../../api/master.api';
import { TicketApi } from '../../../../api/ticket.api';
import { TicketCategoryDto, TicketPriorityDto } from '../../../../api/dtos';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

// Raise a ticket. The category and priority lists come from the master data,
// so whatever an admin sets up is what the user can choose here.
@Component({
  selector: 'app-ticket-create-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule],
  templateUrl: './ticket-create-page.component.html',
  styleUrl: './ticket-create-page.component.scss'
})
export class TicketCreatePageComponent {
  private readonly ticketApi = inject(TicketApi);
  private readonly masterApi = inject(MasterApi);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  categories: TicketCategoryDto[] = [];
  priorities: TicketPriorityDto[] = [];

  title = '';
  description = '';
  categoryId = '';
  priorityId = '';

  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  constructor() {
    forkJoin({
      categories: this.masterApi.getTicketCategories(),
      priorities: this.masterApi.getTicketPriorities()
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: ({ categories, priorities }) => {
          this.categories = categories;
          this.priorities = priorities;
        },
        error: (error: unknown) => (this.errorMessage = this.errorHandler.userMessage(error))
      });
  }

  // Used to tell the user how quickly a ticket of the chosen priority should be resolved.
  get selectedPriority(): TicketPriorityDto | undefined {
    return this.priorities.find((priority) => priority.id === this.priorityId);
  }

  submit(): void {
    this.errorMessage = '';
    this.isSubmitting = true;

    this.ticketApi
      .create({
        title: this.title.trim(),
        description: this.description.trim(),
        categoryId: this.categoryId,
        priorityId: this.priorityId
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isSubmitting = false))
      )
      .subscribe({
        next: (ticket) => void this.router.navigate(['/tickets', ticket.id]),
        error: (error: unknown) => (this.errorMessage = this.errorHandler.userMessage(error))
      });
  }
}
