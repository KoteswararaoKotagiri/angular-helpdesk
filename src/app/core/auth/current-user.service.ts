import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Roles } from '../constants';

export interface CurrentUser {
  id?: string;
  email?: string;
  fullName?: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class CurrentUserService {
  private readonly currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);

  readonly currentUser$: Observable<CurrentUser | null> = this.currentUserSubject.asObservable();

  get snapshot(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  // Used only to show or hide parts of the screen. The API checks the same rules again.
  get isAdmin(): boolean {
    return this.hasRole(Roles.Admin);
  }

  get isStaff(): boolean {
    return this.hasRole(Roles.Admin) || this.hasRole(Roles.SupportEngineer);
  }

  setUser(user: CurrentUser | null): void {
    this.currentUserSubject.next(user);
  }

  private hasRole(role: string): boolean {
    return this.snapshot?.roles.includes(role) ?? false;
  }
}
