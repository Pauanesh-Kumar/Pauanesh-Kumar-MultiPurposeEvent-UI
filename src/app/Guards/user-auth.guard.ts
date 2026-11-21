import { CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../Services/auth.service';

export const userOnlyGuard: CanMatchFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Not logged in → go to login
  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  // 2. Logged in as Admin → STRICTLY FORBIDDEN
  const isAdmin = authService.currentUser()?.['IsAdmin'] === 'True';
  if (isAdmin) {
    return router.createUrlTree(['/unauthorized']);
  }

  // 3. Normal user → allowed
  return true;
};
