import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

// A priority name in its own colour. The colour comes from the priority master data.
@Component({
  selector: 'app-priority-chip',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './priority-chip.component.html',
  styleUrl: './priority-chip.component.scss'
})
export class PriorityChipComponent {
  @Input({ required: true }) label = '';
  @Input() color = '';
}
