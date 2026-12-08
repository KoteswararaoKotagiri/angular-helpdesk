import { Component, Input } from '@angular/core';

// A status name in its own colour. The colour comes from the status master data,
// so a status an admin adds or recolours looks right everywhere without a code change.
@Component({
  selector: 'app-status-chip',
  standalone: true,
  template: `<span class="chip" [style.--chip-color]="color || null">{{ label }}</span>`,
  styleUrl: './status-chip.component.scss'
})
export class StatusChipComponent {
  @Input({ required: true }) label = '';
  @Input() color = '';
}
