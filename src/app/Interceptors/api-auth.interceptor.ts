import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../Services/auth.service';

export const apiAuthInterceptor: HttpInterceptorFn = (request, next) => {
  const apiUrl = new URL(environment.apiAddress, document.baseURI);
  const requestUrl = new URL(request.url, document.baseURI);
  const apiPath = apiUrl.pathname.replace(/\/+$/, '');
  const isApiRequest = requestUrl.origin === apiUrl.origin &&
    (requestUrl.pathname === apiPath || requestUrl.pathname.startsWith(`${apiPath}/`));
  const isAuthenticationRequest = isApiRequest && [
    `${apiPath}/Token/generate-token`,
    `${apiPath}/Token/token-refresh`,
    `${apiPath}/User/register-user`
  ].includes(requestUrl.pathname);

  if (!isApiRequest || isAuthenticationRequest) {
    return next(request);
  }

  const auth = inject(AuthService);
  const token = auth.getToken();
  if (!token || !auth.isLoggedIn()) {
    return next(request);
  }

  const authenticatedRequest = request.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.logout();
      }
      return throwError(() => error);
    })
  );
};
