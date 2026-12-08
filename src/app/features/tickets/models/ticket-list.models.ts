import { TicketDto } from '../../../api/dtos';

export type TicketTone = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'neutral';

// A number shown in the tiles above the ticket list.
export interface TicketMetric {
  label: string;
  value: number;
  tone: TicketTone;
}

// Which tickets the list shows. 'mine' and 'unassigned' are for support staff.
export type TicketScope = 'all' | 'mine' | 'unassigned';

export interface SlaView {
  label: string;
  tone: TicketTone;
}

// How the SLA state worked out by the server is worded and coloured on the screens.
// The state itself ('OnTrack' | 'AtRisk' | 'Breached' | 'Met') and the warning threshold
// come from the API; this is only the wording.
export function slaView(ticket: Pick<TicketDto, 'slaStatus' | 'isClosed'>): SlaView {
  switch (ticket.slaStatus) {
    case 'OnTrack':
      return { label: 'On track', tone: 'green' };
    case 'AtRisk':
      return { label: 'Due soon', tone: 'amber' };
    case 'Breached':
      return { label: ticket.isClosed ? 'Finished late' : 'Overdue', tone: 'red' };
    case 'Met':
      return { label: 'Finished on time', tone: 'green' };
    default:
      return { label: 'No due date', tone: 'neutral' };
  }
}
