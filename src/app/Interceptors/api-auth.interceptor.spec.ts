import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { appConfig } from '../app.config';
import { AuthService } from '../Services/auth.service';
import { CreativityService } from '../Services/creativity-api.service';

describe('registered API authentication interceptor', () => {
  let http: HttpClient;
  let requests: HttpTestingController;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['getToken', 'isLoggedIn', 'logout']);
    auth.getToken.and.returnValue('test-access-token');
    auth.isLoggedIn.and.returnValue(true);
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting(), { provide: AuthService, useValue: auth }]
    });
    http = TestBed.inject(HttpClient);
    requests = TestBed.inject(HttpTestingController);
  });

  afterEach(() => requests.verify());

  it('sends the bearer token to Creativity endpoints', () => {
    const url = `${environment.apiAddress}/Creativity/author/7?type=Story`;
    http.get(url).subscribe();
    const request = requests.expectOne(url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    request.flush([]);
  });

  it('authenticates a Creativity creation and unwraps the API response', () => {
    const client = TestBed.inject(CreativityService);
    const payload = { type: 'Story' as const, title: 'Title', content: 'Content', status: 'Draft' as const };
    const response = { ...payload, id: 5, authorId: 7, createdAt: '2026-01-01', updatedAt: '2026-01-01' };
    client.create(payload).subscribe(item => expect(item).toEqual(response));
    const request = requests.expectOne(`${environment.apiAddress}/Creativity`);
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Authorization')).toBe(`Bearer ${auth.getToken()}`);
    expect(request.request.body).toEqual({ ...payload, mediaUrl: null });
    request.flush({ Success: true, Data: response, Message: 'Created' });
  });

  it('does not send credentials to other origins or paths outside the API', () => {
    for (const url of ['https://example.com/image', `${environment.apiAddress}-other/Creativity`]) {
      http.get(url).subscribe();
      const request = requests.expectOne(url);
      expect(request.request.headers.has('Authorization')).toBeFalse();
      request.flush({});
    }
  });

  it('does not add bearer credentials to sign-in and does not log out on rejected credentials', () => {
    const url = `${environment.apiAddress}/Token/generate-token`;
    let status = 0;
    http.post(url, {}).subscribe({ error: (error: HttpErrorResponse) => status = error.status });
    const request = requests.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
    expect(auth.logout).not.toHaveBeenCalled();
  });

  it('does not send a bearer token when signed out', () => {
    auth.isLoggedIn.and.returnValue(false);
    const url = `${environment.apiAddress}/Creativity/1`;
    http.get(url).subscribe();
    const request = requests.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({});
  });

  it('logs out and propagates a 401 for an authenticated API request', () => {
    const url = `${environment.apiAddress}/Creativity/1`;
    let status = 0;
    http.get(url).subscribe({ error: (error: HttpErrorResponse) => status = error.status });
    const request = requests.expectOne(url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
    expect(auth.logout).toHaveBeenCalledTimes(1);
  });
});
