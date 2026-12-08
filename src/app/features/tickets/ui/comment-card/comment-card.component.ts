import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CommentDto } from '../../../../api/dtos';
import { initials } from '../../../../shared/utils';

// One comment that everyone on the ticket can see.
@Component({
  selector: 'app-comment-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comment-card.component.html',
  styleUrl: './comment-card.component.scss'
})
export class CommentCardComponent {
  @Input({ required: true }) comment!: CommentDto;

  get authorInitials(): string {
    return initials(this.comment.authorName);
  }
}
