import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../Services/auth.service';

export const authenticatedGuard: CanActivateFn = () =>
  inject(AuthService).isLoggedInNow() ? true : inject(Router).createUrlTree(['/login']);
