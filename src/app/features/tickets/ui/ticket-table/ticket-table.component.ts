import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TicketDto } from '../../../../api/dtos';
import { TicketRowComponent } from '../ticket-row/ticket-row.component';

@Component({
  selector: 'app-ticket-table',
  standalone: true,
  imports: [CommonModule, TicketRowComponent],
  templateUrl: './ticket-table.component.html',
  styleUrl: './ticket-table.component.scss'
})
export class TicketTableComponent {
  @Input() tickets: TicketDto[] = [];
}
