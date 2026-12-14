import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WritingReviewComponent } from './writing-review.component';
import { environment } from '../../../../environments/environment';

describe('WritingReviewComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WritingReviewComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('only sends the draft after an explicit request and displays the suggestion', () => {
    const fixture = TestBed.createComponent(WritingReviewComponent);
    fixture.componentRef.setInput('text', 'मेरा मसौदा');
    fixture.detectChanges();
    http.expectNone(`${environment.apiAddress}/writing-assistant/review`);

    fixture.componentInstance.review();
    const request = http.expectOne(`${environment.apiAddress}/writing-assistant/review`);
    expect(request.request.body).toEqual({ text: 'मेरा मसौदा' });
    request.flush({ Success: true, Data: { suggestion: 'शब्दों में सुधार करें।' }, Message: '' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('शब्दों में सुधार करें।');
    expect(fixture.componentInstance.text).toBe('मेरा मसौदा');
  });

  it('shows a failure without changing the draft', () => {
    const fixture = TestBed.createComponent(WritingReviewComponent);
    fixture.componentRef.setInput('text', 'draft');
    fixture.detectChanges();
    fixture.componentInstance.review();
    http.expectOne(`${environment.apiAddress}/writing-assistant/review`).flush('unavailable', { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('उपलब्ध नहीं');
    expect(fixture.componentInstance.text).toBe('draft');
  });
});
