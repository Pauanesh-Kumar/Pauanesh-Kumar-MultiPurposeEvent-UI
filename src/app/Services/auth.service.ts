import { inject, Injectable, signal, computed } from '@angular/core';
import {HttpClient, HttpHeaders, HttpResponse} from '@angular/common/http';
import { UtilService } from './util.service';
import { environment } from '../../environments/environment';
import { RegisterUserDto } from '../Models/interfaces/RegisterUserDto';
import { LoginRequest } from '../Models/interfaces/login-request';
import { catchError, tap, map } from 'rxjs/operators';
import { JwtPayload } from '../Models/interfaces/jwt-payload';
import { TokenResponse } from '../Models/interfaces/token-response';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';
import { RefreshTokenRequest } from '../Models/interfaces/refresh-token-request';
import { Observable, throwError } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  httpHeaders: HttpHeaders;
  private isAuthenticated = signal(false);
  private user = signal<JwtPayload | null>(null);

  isLoggedIn = this.isAuthenticated.asReadonly();
  currentUser = computed(() => this.user());
  
  httpClient = inject(HttpClient);
  utilService = inject(UtilService);
  router = inject(Router);
  constructor() 
  { 
    this.httpHeaders = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    this.checkStoredToken();
  }

  RegisterUser(registerUserDto: RegisterUserDto): Observable<HttpResponse<any>> {
    return this.httpClient.post<any>(
      environment.apiAddress + '/User/register-user',
      JSON.stringify(registerUserDto),
      { headers: this.httpHeaders, observe: 'response' },
    );
  }
    
  login(credentials: LoginRequest) {
  return this.httpClient.post<any>(`${environment.apiAddress}/Token/generate-token`, credentials).pipe(
    map(response => {
      // ← THIS IS THE ONLY CHANGE NEEDED
      if (!response?.Success || !response?.Data?.accessToken) {
        throw new Error(response?.Message || 'Login failed');
      }
      return {
        accessToken: response.Data.accessToken,
        refreshToken: response.Data.refreshToken
      } as TokenResponse;
    }),
    tap(tokenData => this.setSession(tokenData)),
    catchError(err => {
      console.error('Login failed', err);
      return throwError(() => err.message || 'Invalid email or password');
    })
  );
}

  private setSession(tokenData: TokenResponse) {
  if (!tokenData?.accessToken || typeof tokenData.accessToken !== 'string') {
    console.error('Invalid token received', tokenData);
    return;
  }

  let decoded: JwtPayload;
  try {
    decoded = jwtDecode<JwtPayload>(tokenData.accessToken);
  } catch (error) {
    console.error('Token decode failed', error);
    return;
  }

  const expiresAt = decoded.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + environment.tokenExpiryInMinutes * 60 * 1000);

  Cookies.set('access_token', tokenData.accessToken, {
    expires: expiresAt,
    secure: location.protocol === 'https:',
    sameSite: 'lax',
    path: '/'
  });

  Cookies.set('refresh_token', tokenData.refreshToken, {
    expires: environment.refreshTokenExpiryInDays || 30,
    secure: location.protocol === 'https:',
    sameSite: 'lax',
    path: '/'
  });

  this.isAuthenticated.set(true);
  this.user.set(decoded);
}

  logout() {
    Cookies.remove('access_token', { path: '/' });
    Cookies.remove('refresh_token', { path: '/' });
    this.isAuthenticated.set(false);
    this.user.set(null);
    this.router.navigate(['/login']);
  }
  getToken(): string | undefined {
    return Cookies.get('access_token');
  }

  isLoggedInNow(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = jwtDecode<JwtPayload>(token);
      const isExpired = payload.exp ? Date.now() >= payload.exp * 1000 : false;
      return !isExpired;
    } catch {
      return false;
    }
  }

  private checkStoredToken() {
    if (this.isLoggedInNow()) {
      this.isAuthenticated.set(true);
      this.user.set(jwtDecode<JwtPayload>(this.getToken()!));
    } else {
      this.isAuthenticated.set(false);
      this.user.set(null); 
    }
  }
  // Optional: Auto refresh before expiry
  startTokenRefreshTimer() {
    const token = this.getToken();
    if (!token) return;

    const payload = jwtDecode<JwtPayload>(token);
    const expiresIn = (payload.exp! * 1000) - Date.now() - 60 * 1000; // 1 min before

    if (expiresIn > 0) {
      setTimeout(() => this.refreshToken().subscribe(), expiresIn);
    }
  }

  refreshToken() {
    const refreshToken = Cookies.get('refresh_token');
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    return this.httpClient.post<TokenResponse>(`${environment.apiAddress}/Token/token-refresh`, {
      refreshToken
    } as RefreshTokenRequest).pipe(
      tap(res => this.setSession(res)),
      catchError(() => {
        this.logout();
        return throwError(() => new Error('Session expired'));
      })
    );
  }
}
