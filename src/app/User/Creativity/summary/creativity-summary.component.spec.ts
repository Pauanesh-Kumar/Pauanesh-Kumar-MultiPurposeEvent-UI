import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { CreativitySummaryComponent } from './creativity-summary.component';

describe('CreativitySummaryComponent', () => {
  const url = `${environment.apiAddress}/Creativity/5/feedback-summary`;
  let http: HttpTestingController;

  const summary = (overrides = {}) => ({
    creativityId: 5, title: 'Poem', totalReactions: 4, totalComments: 2,
    reactionCounts: { Like: 3, Angry: 1 }, positiveReactions: 3, negativeReactions: 1, emotionalReactions: 0,
    reactionSentiment: 'Positive', aiStatus: 'Available', aiSentimentCounts: { Positive: 1, Neutral: 0, Negative: 1 },
    aiOverallSentiment: 'Positive', pendingComments: 0,
    comments: [
      { id: 1, name: 'A', content: 'great', createdAt: '2026-01-01T00:00:00Z', label: 'Positive', confidence: .9 },
      { id: 2, name: 'B', content: 'bad', createdAt: '2026-01-01T00:00:00Z', label: 'Negative', confidence: .8 }
    ], ...overrides
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreativitySummaryComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '5' }) } } }]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('renders reaction totals, AI sentiment chips and the donut', async () => {
    const fixture = TestBed.createComponent(CreativitySummaryComponent);
    fixture.detectChanges();
    http.expectOne(url).flush({ Success: true, Data: summary(), Message: '' });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Poem');
    expect(element.querySelectorAll('.chip').length).toBe(2);
    expect(element.querySelector('.donut')).not.toBeNull();
    expect(element.querySelector('.alert-warning')).toBeNull();
  });

  it('shows a clear message when the AI model is not trained', async () => {
    const fixture = TestBed.createComponent(CreativitySummaryComponent);
    fixture.detectChanges();
    http.expectOne(url).flush({
      Success: true, Message: '',
      Data: summary({ aiStatus: 'ModelNotTrained', aiSentimentCounts: { Positive: 0, Neutral: 0, Negative: 0 }, aiOverallSentiment: null, pendingComments: 2, comments: [] })
    });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.alert-warning')?.textContent).toContain('प्रशिक्षित नहीं');
    expect(element.querySelector('.donut')).toBeNull();
  });

  it('shows an error when the creativity is not the author\'s', async () => {
    const fixture = TestBed.createComponent(CreativitySummaryComponent);
    fixture.detectChanges();
    http.expectOne(url).flush('nf', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert-danger')).not.toBeNull();
  });
});
