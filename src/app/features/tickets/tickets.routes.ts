import { Routes } from '@angular/router';

export const TICKETS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/ticket-list-page/ticket-list-page.component').then((m) => m.TicketListPageComponent)
  },
  {
    // Must come before ':ticketId', or "new" would be read as a ticket id.
    path: 'new',
    loadComponent: () =>
      import('./pages/ticket-create-page/ticket-create-page.component').then((m) => m.TicketCreatePageComponent)
  },
  {
    path: ':ticketId',
    loadComponent: () =>
      import('./pages/ticket-details-page/ticket-details-page.component').then((m) => m.TicketDetailsPageComponent)
  }
];
