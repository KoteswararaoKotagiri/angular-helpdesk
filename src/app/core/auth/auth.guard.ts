import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // No token, or it has expired: forget the user and ask them to sign in again.
  authService.logout(false);
  return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};
