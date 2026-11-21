import { CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../Services/auth.service';

export const adminOnlyGuard: CanMatchFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Not logged in → go to login
  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  // 2. Logged in but NOT Admin → STRICTLY FORBIDDEN
  const isAdmin = authService.currentUser()?.['IsAdmin'] === 'True';
  if (!isAdmin) {
    return router.createUrlTree(['/unauthorized']);
  }

  // 3. Real Admin → allowed
  return true;
};
