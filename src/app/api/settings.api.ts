import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { toApiError } from './api-error';
import { ClientSettings } from './dtos';

// The rules the screens must show and follow: upload limits and the password rule.
// They are set in the server's appsettings.json; nothing about them is written in the Angular code.
@Injectable({ providedIn: 'root' })
export class SettingsApi {
  private readonly http = inject(HttpClient);

  // Loaded once and shared by every screen that needs it.
  readonly clientSettings$: Observable<ClientSettings> = this.http
    .get<ClientSettings>(`${environment.apiUrl}/api/settings/client`)
    .pipe(
      catchError((error: unknown) => throwError(() => toApiError(error))),
      shareReplay(1)
    );
}

// Checks a password against the server's rule. Returns the rule text when it is not met, otherwise null.
// (The server checks again; this only saves the user a round trip.)
export function passwordProblem(password: string, policy: ClientSettings['passwordPolicy']): string | null {
  const meetsRule =
    password.length >= policy.minLength &&
    password.length <= policy.maxLength &&
    (!policy.requireUppercase || /\p{Lu}/u.test(password)) &&
    (!policy.requireLowercase || /\p{Ll}/u.test(password)) &&
    (!policy.requireDigit || /\p{Nd}/u.test(password)) &&
    (!policy.requireSymbol || /[^\p{L}\p{Nd}]/u.test(password));

  return meetsRule ? null : policy.description;
}

// Checks a file against the server's upload rules. Returns the problem as text, or null when the file is fine.
export function uploadProblem(file: File, uploads: ClientSettings['uploads']): string | null {
  const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';

  if (!uploads.allowedExtensions.includes(extension)) {
    return `This file type is not allowed. Allowed types: ${uploads.allowedExtensions.join(', ')}.`;
  }

  if (file.size > uploads.maxFileSizeMb * 1024 * 1024) {
    return `The file is larger than ${uploads.maxFileSizeMb} MB.`;
  }

  return null;
}
