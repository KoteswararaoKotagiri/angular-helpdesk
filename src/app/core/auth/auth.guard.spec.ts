import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  let auth: jasmine.SpyObj<AuthService>;

  const run = (url: string) =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['isAuthenticated', 'logout']);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
  });

  it('lets a signed-in user through', () => {
    auth.isAuthenticated.and.returnValue(true);

    expect(run('/tickets')).toBeTrue();
  });

  it('sends a signed-out user to the sign-in page and remembers where they were going', () => {
    auth.isAuthenticated.and.returnValue(false);

    const result = run('/tickets/new') as UrlTree;

    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/auth/login?returnUrl=%2Ftickets%2Fnew');
    expect(auth.logout).toHaveBeenCalledWith(false);
  });
});
