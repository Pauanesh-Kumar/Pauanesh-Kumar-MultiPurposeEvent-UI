import { CanActivateFn,  Router } from '@angular/router';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../Services/auth.service';

export const LoggedInRedirectGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
      // Change '/user' or '/admin' to whatever your post-login landing page is
      const isAdmin = authService.currentUser()?.['IsAdmin'] === 'True';
      if (isAdmin) {
        return router.createUrlTree(['/admin']);
      } else {
          return router.createUrlTree(['/user']);
      }
    }
    return true; // not logged in → show public pages (including home)
  }
