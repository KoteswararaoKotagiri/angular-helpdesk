import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  DepartmentDto,
  RoleDto,
  SaveDepartmentRequest,
  SaveRoleRequest,
  SaveTicketCategoryRequest,
  SaveTicketPriorityRequest,
  SaveTicketStatusRequest,
  TicketCategoryDto,
  TicketPriorityDto,
  TicketStatusDto
} from './dtos';
import { toApiError } from './api-error';

// One master list on the server (roles, departments, ...). All five have the same four calls.
export class MasterList<TItem, TSave> {
  constructor(
    private readonly http: HttpClient,
    private readonly url: string
  ) {}

  // all = false: what a dropdown needs. all = true: the admin view (inactive rows and usage counts).
  list(all = false): Observable<TItem[]> {
    return this.http.get<TItem[]>(this.url, all ? { params: { all: true } } : {}).pipe(this.handle());
  }

  create(request: TSave): Observable<TItem> {
    return this.http.post<TItem>(this.url, request).pipe(this.handle());
  }

  update(id: string, request: TSave): Observable<TItem> {
    return this.http.put<TItem>(`${this.url}/${id}`, request).pipe(this.handle());
  }

  // Soft delete on the server: the row is hidden, old tickets and users still show its name.
  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(this.handle());
  }

  private handle<T>() {
    return catchError<T, Observable<never>>((error: unknown) => throwError(() => toApiError(error)));
  }
}

@Injectable({
  providedIn: 'root'
})
export class MasterApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/master`;

  readonly roles = new MasterList<RoleDto, SaveRoleRequest>(this.http, `${this.baseUrl}/roles`);
  readonly departments = new MasterList<DepartmentDto, SaveDepartmentRequest>(this.http, `${this.baseUrl}/departments`);
  readonly statuses = new MasterList<TicketStatusDto, SaveTicketStatusRequest>(this.http, `${this.baseUrl}/ticket-statuses`);
  readonly priorities = new MasterList<TicketPriorityDto, SaveTicketPriorityRequest>(this.http, `${this.baseUrl}/ticket-priorities`);
  readonly categories = new MasterList<TicketCategoryDto, SaveTicketCategoryRequest>(this.http, `${this.baseUrl}/ticket-categories`);

  // Shortcuts for dropdowns.
  getRoles(): Observable<RoleDto[]> {
    return this.roles.list();
  }

  getDepartments(): Observable<DepartmentDto[]> {
    return this.departments.list();
  }

  getTicketStatuses(): Observable<TicketStatusDto[]> {
    return this.statuses.list();
  }

  getTicketPriorities(): Observable<TicketPriorityDto[]> {
    return this.priorities.list();
  }

  getTicketCategories(): Observable<TicketCategoryDto[]> {
    return this.categories.list();
  }
}
