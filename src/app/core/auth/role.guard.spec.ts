import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Roles } from '../constants';
import { AuthService } from './auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let auth: jasmine.SpyObj<AuthService>;

  const run = (roles: string[]) =>
    TestBed.runInInjectionContext(() =>
      roleGuard({ data: { roles } } as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

  const urlOf = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['isAuthenticated', 'hasRole']);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
  });

  it('lets a user with an allowed role through', () => {
    auth.isAuthenticated.and.returnValue(true);
    auth.hasRole.and.returnValue(true);

    expect(run([Roles.Admin])).toBeTrue();
    expect(auth.hasRole).toHaveBeenCalledWith([Roles.Admin]);
  });

  it('sends a user without the role to the dashboard', () => {
    auth.isAuthenticated.and.returnValue(true);
    auth.hasRole.and.returnValue(false);

    expect(urlOf(run([Roles.Admin]))).toBe('/dashboard');
  });

  it('sends a signed-out user to the sign-in page', () => {
    auth.isAuthenticated.and.returnValue(false);

    expect(urlOf(run([Roles.Admin]))).toBe('/auth/login');
  });
});
