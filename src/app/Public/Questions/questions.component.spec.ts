import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { QuestionsComponent } from './questions.component';

describe('QuestionsComponent', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [QuestionsComponent], providers: [provideZonelessChangeDetection(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('submits the question and displays the returned public source', () => {
    const fixture = TestBed.createComponent(QuestionsComponent);
    fixture.detectChanges();
    fixture.componentInstance.question = 'rain?';
    fixture.componentInstance.ask();
    const request = http.expectOne(`${environment.apiAddress}/public-questions`);
    expect(request.request.body).toEqual({ question: 'rain?' });
    request.flush({ Success: true, Data: { answer: 'Rain [7]', sources: [{ id: 7, title: 'Rain poem', type: 'Poetry', category: null }] } });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Rain [7]');
    expect(fixture.nativeElement.textContent).toContain('Rain poem');
  });

  it('reports a changed source instead of displaying an answer', () => {
    const fixture = TestBed.createComponent(QuestionsComponent);
    fixture.detectChanges();
    fixture.componentInstance.question = 'rain';
    fixture.componentInstance.ask();
    http.expectOne(`${environment.apiAddress}/public-questions`).flush('changed', { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('स्रोत बदल गया');
    expect(fixture.componentInstance.result()).toBeNull();
  });
});
