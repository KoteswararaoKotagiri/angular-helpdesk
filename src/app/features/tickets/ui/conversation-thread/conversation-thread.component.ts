import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommentDto, CreateCommentRequestDto } from '../../../../api/dtos';
import { CommentCardComponent } from '../comment-card/comment-card.component';
import { InternalNoteCardComponent } from '../internal-note-card/internal-note-card.component';
import { MessageComposerComponent } from '../message-composer/message-composer.component';

// The comments on a ticket, with the box to write a new one on top.
@Component({
  selector: 'app-conversation-thread',
  standalone: true,
  imports: [CommonModule, MatIconModule, CommentCardComponent, InternalNoteCardComponent, MessageComposerComponent],
  templateUrl: './conversation-thread.component.html',
  styleUrl: './conversation-thread.component.scss'
})
export class ConversationThreadComponent {
  @Input({ required: true }) comments: CommentDto[] = [];

  // False once the ticket is closed.
  @Input() canReply = true;

  // Internal notes are for support staff only.
  @Input() canAddInternalNote = false;

  @Input() authorName = '';
  @Input() busy = false;

  @Output() commentSubmitted = new EventEmitter<CreateCommentRequestDto>();

  @ViewChild(MessageComposerComponent) private composer?: MessageComposerComponent;

  focusComposer(): void {
    this.composer?.focus();
  }

  // Called by the page after the comment was saved.
  resetComposer(): void {
    this.composer?.reset();
  }
}
