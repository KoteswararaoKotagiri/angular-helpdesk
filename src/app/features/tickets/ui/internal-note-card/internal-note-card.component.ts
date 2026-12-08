import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommentDto } from '../../../../api/dtos';
import { initials } from '../../../../shared/utils';

// A note only support staff can see. The API never sends these to the requester.
@Component({
  selector: 'app-internal-note-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './internal-note-card.component.html',
  styleUrl: './internal-note-card.component.scss'
})
export class InternalNoteCardComponent {
  @Input({ required: true }) comment!: CommentDto;

  get authorInitials(): string {
    return initials(this.comment.authorName);
  }
}
