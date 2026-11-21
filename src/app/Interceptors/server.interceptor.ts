// interceptors/server.interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../Services/auth.service';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export const serverInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Only add Authorization header if user is authenticated
  const authReq = authService.isLoggedIn()
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${authService.getToken()}`
        }
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // === CENTRALIZED ERROR HANDLING (no UI feedback here) ===

      // 401: Unauthorized → force logout + redirect
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login'], { replaceUrl: true });
      }

      // 403: Forbidden → optional redirect or silent
      if (error.status === 403) {
        // Optionally redirect to access-denied page
        // router.navigate(['/access-denied']);
      }

      // === DEV-ONLY LOGGING (never in production) ===
      if (!environment.production) {
        console.group(`HTTP Error ${error.status}`);
        console.error('URL:', error.url);
        console.error('Message:', error.error?.Message || error.message);
        console.error('Full Error:', error);
        console.groupEnd();
      }

      // === RE-THROW: Let components handle UI (form errors, messages, etc.) ===
      return throwError(() => error);
    })
  );
};