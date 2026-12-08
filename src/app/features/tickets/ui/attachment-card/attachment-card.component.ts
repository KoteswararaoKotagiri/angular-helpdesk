import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AttachmentDto } from '../../../../api/dtos';
import { formatBytes } from '../../../../shared/utils';

// One file on a ticket, with a download button.
@Component({
  selector: 'app-attachment-card',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './attachment-card.component.html',
  styleUrl: './attachment-card.component.scss'
})
export class AttachmentCardComponent {
  @Input({ required: true }) attachment!: AttachmentDto;
  @Output() downloadRequested = new EventEmitter<AttachmentDto>();

  get size(): string {
    return formatBytes(this.attachment.fileSize);
  }

  // Picks an icon from the file's content type.
  get icon(): string {
    const type = this.attachment.contentType;
    if (type.includes('image')) return 'image';
    if (type.includes('pdf')) return 'picture_as_pdf';
    if (type.includes('sheet')) return 'table_chart';
    return 'description';
  }
}
