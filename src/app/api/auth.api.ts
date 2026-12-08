import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequestDto, LoginResponseDto, RegisterRequestDto } from './dtos';
import { toApiError } from './api-error';

@Injectable({
  providedIn: 'root'
})
export class AuthApi {
  private readonly baseUrl = `${environment.apiUrl}/api/auth`;

  constructor(private readonly http: HttpClient) {}

  login(request: LoginRequestDto): Observable<LoginResponseDto> {
    return this.http.post<LoginResponseDto>(`${this.baseUrl}/login`, request).pipe(
      catchError((error: unknown) => throwError(() => toApiError(error)))
    );
  }

  register(request: RegisterRequestDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/register`, request).pipe(
      catchError((error: unknown) => throwError(() => toApiError(error)))
    );
  }
}
