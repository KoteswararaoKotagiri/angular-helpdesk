import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { CreateCommentRequestDto } from '../../../../api/dtos';
import { initials } from '../../../../shared/utils';

// The box for writing a comment. Support staff can switch it to "Internal note",
// which the requester never sees.
@Component({
  selector: 'app-message-composer',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatButtonToggleModule, MatIconModule],
  templateUrl: './message-composer.component.html',
  styleUrl: './message-composer.component.scss'
})
export class MessageComposerComponent {
  @Input() canAddInternalNote = false;
  @Input() authorName = '';

  // True while the comment is being saved.
  @Input() busy = false;

  @Output() submitted = new EventEmitter<CreateCommentRequestDto>();

  @ViewChild('editor') private editor?: ElementRef<HTMLTextAreaElement>;

  mode: 'reply' | 'note' = 'reply';
  draft = '';

  get authorInitials(): string {
    return initials(this.authorName);
  }

  get isNote(): boolean {
    return this.canAddInternalNote && this.mode === 'note';
  }

  // The text stays in the box until the page calls reset(), so nothing is lost if saving fails.
  submit(): void {
    const body = this.draft.trim();
    if (!body || this.busy) {
      return;
    }

    this.submitted.emit({ body, isInternal: this.isNote });
  }

  reset(): void {
    this.draft = '';
    this.mode = 'reply';
  }

  focus(): void {
    this.editor?.nativeElement.focus();
  }
}
