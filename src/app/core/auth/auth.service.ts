import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { AuthApi } from '../../api/auth.api';
import { LoginRequestDto, LoginResponseDto } from '../../api/dtos';
import { StorageService } from '../services/storage.service';
import { CurrentUser, CurrentUserService } from './current-user.service';

// The claims the API puts in the token (see JwtService.GenerateToken in the backend).
interface JwtPayload {
  exp?: number;
  nameid?: string;
  email?: string;
  name?: string;
  role?: string | string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'helpdesk.auth.token';
  // Start false; the constructor calls restoreSession() to set the real state once
  // injected dependencies (storage) are available. Referencing this.storage in a field
  // initializer would run before the constructor assigns it (ES2022 class-field semantics).
  private readonly authStateSubject = new BehaviorSubject<boolean>(false);

  readonly isAuthenticated$ = this.authStateSubject.asObservable();

  constructor(
    private readonly authApi: AuthApi,
    private readonly storage: StorageService,
    private readonly currentUserService: CurrentUserService,
    private readonly router: Router
  ) {
    this.restoreSession();
  }

  login(request: LoginRequestDto): Observable<CurrentUser> {
    return this.authApi.login(request).pipe(
      tap((response) => this.persistLogin(response)),
      map(() => this.currentUserService.snapshot as CurrentUser)
    );
  }

  logout(redirect = true): void {
    this.storage.remove(this.tokenKey);
    this.currentUserService.setUser(null);
    this.authStateSubject.next(false);
    if (redirect) {
      void this.router.navigateByUrl('/auth/login');
    }
  }

  // Called once when the app starts (page load or refresh): rebuild the user from the saved token.
  restoreSession(): void {
    const token = this.getToken();
    if (!token || this.isTokenExpired(token)) {
      this.logout(false);
      return;
    }

    this.currentUserService.setUser(this.buildUserFromToken(token));
    this.authStateSubject.next(true);
  }

  getToken(): string | null {
    return this.storage.get<string>(this.tokenKey);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  hasRole(allowedRoles: string[]): boolean {
    const roles = this.currentUserService.snapshot?.roles ?? [];
    return allowedRoles.length === 0 || roles.some((role) => allowedRoles.includes(role));
  }

  isTokenExpired(token = this.getToken() ?? ''): boolean {
    if (!token) {
      return true;
    }

    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.exp ? decoded.exp * 1000 <= Date.now() : false;
    } catch {
      return true;
    }
  }

  private persistLogin(response: LoginResponseDto): void {
    this.storage.set(this.tokenKey, response.token);
    this.currentUserService.setUser({
      id: response.userId,
      email: response.email,
      fullName: response.fullName,
      roles: [response.role]
    });
    this.authStateSubject.next(true);
  }

  private buildUserFromToken(token: string): CurrentUser {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      const roleClaim = decoded.role;
      return {
        id: decoded.nameid,
        email: decoded.email,
        fullName: decoded.name,
        roles: Array.isArray(roleClaim) ? roleClaim : roleClaim ? [roleClaim] : []
      };
    } catch {
      return { roles: [] };
    }
  }
}
