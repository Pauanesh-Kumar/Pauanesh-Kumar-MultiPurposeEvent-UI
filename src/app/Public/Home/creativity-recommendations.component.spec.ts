import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { CreativityRecommendationsComponent } from './creativity-recommendations.component';

describe('Creativity recommendations', () => {
  it('displays the fallback label and links returned poetry', async () => {
    await TestBed.configureTestingModule({ imports: [CreativityRecommendationsComponent], providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(CreativityRecommendationsComponent);
    fixture.componentRef.setInput('visitorId', 'f137a275-51fe-42a9-9f4e-e55e64ca7eb0');
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne(r => r.url === `${environment.apiAddress}/creativity-recommendations`);
    expect(request.request.params.get('visitorId')).toBe('f137a275-51fe-42a9-9f4e-e55e64ca7eb0');
    request.flush({ Success: true, Data: { mode: 'recent', items: [{ id: 8, title: 'कविता', authorName: 'लेखक', category: null }] } });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('नई सार्वजनिक कविताएँ');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/creativity/8');
    http.verify();
  });
});
