import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttachmentDto, ClientSettings } from '../../../../api/dtos';
import { AttachmentCardComponent } from '../attachment-card/attachment-card.component';
import { UploadZoneComponent } from '../upload-zone/upload-zone.component';

// The files on a ticket, with the upload button on top.
@Component({
  selector: 'app-attachment-panel',
  standalone: true,
  imports: [CommonModule, AttachmentCardComponent, UploadZoneComponent],
  templateUrl: './attachment-panel.component.html',
  styleUrl: './attachment-panel.component.scss'
})
export class AttachmentPanelComponent {
  @Input({ required: true }) attachments: AttachmentDto[] = [];

  // False once the ticket is closed.
  @Input() canUpload = true;

  // Upload rules from the server settings. The hint text is built from them.
  @Input() uploads?: ClientSettings['uploads'];

  @Input() busy = false;

  @Output() fileSelected = new EventEmitter<File>();
  @Output() downloadRequested = new EventEmitter<AttachmentDto>();

  // e.g. "PDF, PNG, JPG up to 10 MB"
  get uploadHint(): string {
    if (!this.uploads) {
      return '';
    }

    const types = this.uploads.allowedExtensions.map((extension) => extension.replace('.', '').toUpperCase()).join(', ');
    return `${types} up to ${this.uploads.maxFileSizeMb} MB`;
  }

  // For the file picker, so it only offers the allowed types.
  get accept(): string {
    return this.uploads?.allowedExtensions.join(',') ?? '';
  }
}
