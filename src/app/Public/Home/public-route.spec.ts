import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../app.config';
import { routes } from '../../app.routes';
import { environment } from '../../../environments/environment';

describe('public creativity route', () => {
  it('navigates to a shared item and requests the corresponding public feed', async () => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideRouter(routes), provideHttpClientTesting()]
    });
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/creativity/8');
    const request = http.expectOne(r => r.url === `${environment.apiAddress}/public-creativity` && r.params.get('id') === '8');
    request.flush({ Success: true, Data: [], Message: '' });
    expect(router.url).toBe('/creativity/8');
    http.verify();
  });
});
