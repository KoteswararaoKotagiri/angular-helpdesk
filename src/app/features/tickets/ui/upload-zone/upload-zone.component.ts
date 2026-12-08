import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

// Button that opens the file picker. The hint and the allowed types are passed in
// (they come from the server settings), nothing about them is fixed here.
@Component({
  selector: 'app-upload-zone',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './upload-zone.component.html',
  styleUrl: './upload-zone.component.scss'
})
export class UploadZoneComponent {
  // e.g. "PDF, PNG, JPG up to 10 MB"
  @Input() hint = '';

  // Value for the file picker's "accept", e.g. ".pdf,.png"
  @Input() accept = '';

  // True while a file is being uploaded.
  @Input() busy = false;

  @Output() fileSelected = new EventEmitter<File>();

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);

    if (file) {
      this.fileSelected.emit(file);
      input.value = '';
    }
  }
}
