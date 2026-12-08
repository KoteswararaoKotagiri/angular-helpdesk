import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AssigneeDto, CreateTicketRequestDto, PagedTicketResponseDto, TicketDto, TicketHistoryItemDto } from './dtos';
import { toApiError } from './api-error';

@Injectable({
  providedIn: 'root'
})
export class TicketApi {
  private readonly baseUrl = `${environment.apiUrl}/api/ticket`;

  constructor(private readonly http: HttpClient) {}

  create(request: CreateTicketRequestDto): Observable<TicketDto> {
    return this.http.post<TicketDto>(this.baseUrl, request).pipe(this.handle());
  }

  getTickets(query: TicketQuery = {}): Observable<PagedTicketResponseDto> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== false) {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<PagedTicketResponseDto>(this.baseUrl, { params }).pipe(this.handle());
  }

  getTicket(ticketId: string): Observable<TicketDto> {
    return this.http.get<TicketDto>(`${this.baseUrl}/${ticketId}`).pipe(this.handle());
  }

  // Support Engineers a ticket can be assigned to (staff only).
  getAssignees(): Observable<AssigneeDto[]> {
    return this.http.get<AssigneeDto[]>(`${this.baseUrl}/assignees`).pipe(this.handle());
  }

  assign(ticketId: string, assignedToUserId: string): Observable<TicketDto> {
    return this.http.put<TicketDto>(`${this.baseUrl}/${ticketId}/assign`, { assignedToUserId }).pipe(this.handle());
  }

  updateStatus(ticketId: string, statusId: string): Observable<TicketDto> {
    return this.http.put<TicketDto>(`${this.baseUrl}/${ticketId}/status`, { statusId }).pipe(this.handle());
  }

  getHistory(ticketId: string): Observable<TicketHistoryItemDto[]> {
    return this.http.get<TicketHistoryItemDto[]>(`${this.baseUrl}/${ticketId}/history`).pipe(this.handle());
  }

  private handle<T>() {
    return catchError<T, Observable<never>>((error: unknown) => throwError(() => toApiError(error)));
  }
}

export interface TicketQuery {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  statusId?: string;
  priorityId?: string;
  assignedToMe?: boolean;
  unassigned?: boolean;
}
