import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, filter, finalize, forkJoin } from 'rxjs';
import { AttachmentApi } from '../../../../api/attachment.api';
import { CommentApi } from '../../../../api/comment.api';
import { SettingsApi, uploadProblem } from '../../../../api/settings.api';
import { TicketApi } from '../../../../api/ticket.api';
import {
  AttachmentDto,
  ClientSettings,
  CommentDto,
  CreateCommentRequestDto,
  StatusOptionDto,
  TicketDto,
  TicketHistoryItemDto
} from '../../../../api/dtos';
import { CurrentUserService } from '../../../../core/auth/current-user.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ActivityTimelineComponent } from '../../ui/activity-timeline/activity-timeline.component';
import { AssignDialogComponent, AssignDialogData } from '../../ui/assign-dialog/assign-dialog.component';
import { AttachmentPanelComponent } from '../../ui/attachment-panel/attachment-panel.component';
import { ConversationThreadComponent } from '../../ui/conversation-thread/conversation-thread.component';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { MetadataPanelComponent } from '../../ui/metadata-panel/metadata-panel.component';
import { TicketHeaderComponent } from '../../ui/ticket-header/ticket-header.component';

// One ticket: what it is, the conversation, the history and the files, plus the actions the
// signed-in user is allowed to take. Which actions are allowed is decided by the API
// (ticket.canAssign, ticket.canComment, ticket.allowedNextStatuses); this screen only shows them.
@Component({
  selector: 'app-ticket-details-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTabsModule,
    ActivityTimelineComponent,
    AttachmentPanelComponent,
    ConversationThreadComponent,
    LoadingStateComponent,
    MetadataPanelComponent,
    TicketHeaderComponent
  ],
  templateUrl: './ticket-details-page.component.html',
  styleUrl: './ticket-details-page.component.scss'
})
export class TicketDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly ticketApi = inject(TicketApi);
  private readonly commentApi = inject(CommentApi);
  private readonly attachmentApi = inject(AttachmentApi);
  private readonly settingsApi = inject(SettingsApi);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly currentUser = inject(CurrentUserService);
  private readonly notifications = inject(NotificationService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild(ConversationThreadComponent) private thread?: ConversationThreadComponent;

  readonly isAdmin = this.currentUser.isAdmin;
  readonly isStaff = this.currentUser.isStaff;
  readonly userName = this.currentUser.snapshot?.fullName ?? '';

  ticketId = '';
  ticket?: TicketDto;

  // Newest first, so a new comment or history line appears at the top.
  comments: CommentDto[] = [];
  history: TicketHistoryItemDto[] = [];
  attachments: AttachmentDto[] = [];

  // Upload rules from the server settings (size limit, allowed file types).
  uploads?: ClientSettings['uploads'];

  isLoading = true;
  loadError: string | null = null;
  isBusy = false;
  isSendingComment = false;
  isUploading = false;
  selectedTab = 0;

  constructor() {
    // The address can change while this screen stays open (for example from a notification).
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.ticketId = params.get('ticketId') ?? '';
      this.selectedTab = 0;
      this.load(true);
    });

    this.settingsApi.clientSettings$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (settings) => (this.uploads = settings.uploads), error: () => undefined });

    // Someone else changed this ticket: show the new state without a manual refresh.
    this.notifications.ticketChanged$
      .pipe(
        filter((ticketId) => ticketId === this.ticketId),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.load(false));
  }

  // ---------- Actions from the header ----------

  onAssign(): void {
    if (!this.ticket) {
      return;
    }

    // A Support Engineer takes the ticket for themselves; an Admin chooses the engineer.
    if (!this.isAdmin) {
      this.assignTo(this.currentUser.snapshot?.id ?? '');
      return;
    }

    this.dialog
      .open<AssignDialogComponent, AssignDialogData, string | undefined>(AssignDialogComponent, {
        data: { ticketNumber: this.ticket.ticketNumber, currentAssigneeId: this.ticket.assignedToUserId },
        width: '420px'
      })
      .afterClosed()
      .subscribe((userId) => {
        if (userId) {
          this.assignTo(userId);
        }
      });
  }

  onStatusSelected(status: StatusOptionDto): void {
    if (!this.ticket) {
      return;
    }

    // Closing cannot be undone, so ask first.
    if (!status.isFinal) {
      this.changeStatus(status);
      return;
    }

    const data: ConfirmDialogData = {
      title: `${status.name}: ${this.ticket.ticketNumber}`,
      message: `Move this ticket to "${status.name}"? After that it cannot be changed or reopened.`,
      confirmLabel: 'Close ticket'
    };

    this.dialog
      .open(ConfirmDialogComponent, { data, width: '400px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.changeStatus(status);
        }
      });
  }

  reply(): void {
    this.selectedTab = 0;
    // Wait for the tab to be shown before moving the cursor into the text box.
    setTimeout(() => this.thread?.focusComposer());
  }

  // ---------- Conversation ----------

  addComment(request: CreateCommentRequestDto): void {
    this.isSendingComment = true;

    this.commentApi
      .addComment(this.ticketId, request)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isSendingComment = false))
      )
      .subscribe({
        next: (comment) => {
          this.comments = [comment, ...this.comments];
          this.thread?.resetComposer();
          this.toast(comment.isInternal ? 'Internal note added.' : 'Comment added.');
          this.load(false);
        },
        error: (error: unknown) => this.toast(this.errorHandler.userMessage(error), true)
      });
  }

  // ---------- Files ----------

  uploadAttachment(file: File): void {
    const problem = this.uploads ? uploadProblem(file, this.uploads) : null;
    if (problem) {
      this.toast(problem, true);
      return;
    }

    this.isUploading = true;

    this.attachmentApi
      .uploadAttachment(this.ticketId, file)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isUploading = false))
      )
      .subscribe({
        next: (attachment) => {
          this.attachments = [attachment, ...this.attachments];
          this.toast(`"${attachment.fileName}" uploaded.`);
          this.load(false);
        },
        error: (error: unknown) => this.toast(this.errorHandler.userMessage(error), true)
      });
  }

  downloadAttachment(attachment: AttachmentDto): void {
    this.attachmentApi
      .downloadAttachment(this.ticketId, attachment.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = attachment.fileName;
          link.click();
          URL.revokeObjectURL(url);
        },
        error: (error: unknown) => this.toast(this.errorHandler.userMessage(error), true)
      });
  }

  // ---------- Loading ----------

  // showSpinner = true for the first load; false for a quiet refresh after a change.
  private load(showSpinner: boolean): void {
    if (showSpinner) {
      this.isLoading = true;
      this.loadError = null;
    }

    forkJoin({
      ticket: this.ticketApi.getTicket(this.ticketId),
      comments: this.commentApi.getComments(this.ticketId),
      history: this.ticketApi.getHistory(this.ticketId),
      attachments: this.attachmentApi.getAttachments(this.ticketId)
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ ticket, comments, history, attachments }) => {
          this.ticket = ticket;
          this.comments = [...comments].reverse();
          this.history = [...history].reverse();
          this.attachments = attachments;
          this.isLoading = false;
        },
        error: (error: unknown) => {
          // A quiet refresh that fails leaves the screen as it is.
          if (showSpinner) {
            this.ticket = undefined;
            this.loadError = this.errorHandler.userMessage(error);
            this.isLoading = false;
          }
        }
      });
  }

  private assignTo(userId: string): void {
    this.run(this.ticketApi.assign(this.ticketId, userId), (ticket) => `Assigned to ${ticket.assigneeName}.`);
  }

  private changeStatus(status: StatusOptionDto): void {
    this.run(this.ticketApi.updateStatus(this.ticketId, status.id), (ticket) => `Status changed to ${ticket.statusName}.`);
  }

  // Runs an action that returns the updated ticket, then refreshes the history.
  private run(request: Observable<TicketDto>, successMessage: (ticket: TicketDto) => string): void {
    this.isBusy = true;

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isBusy = false))
      )
      .subscribe({
        next: (ticket) => {
          this.ticket = ticket;
          this.toast(successMessage(ticket));
          this.load(false);
        },
        error: (error: unknown) => this.toast(this.errorHandler.userMessage(error), true)
      });
  }

  private toast(message: string, isError = false): void {
    this.snackBar.open(message, 'OK', { duration: isError ? 7000 : 3500 });
  }
}
