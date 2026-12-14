import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AssistantMessagingService, QuestionAnswer } from '../../Services/assistant-messaging.service';

@Component({
  selector: 'app-questions',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="container py-5" style="max-width: 850px">
      <h1>AI प्रश्नोत्तर</h1>
      <p>सामान्य ज्ञान और हाल की सार्वजनिक रचनाओं से प्रश्न पूछें। AI गलत हो सकता है; उत्तर और स्रोत स्वयं जाँचें। निजी जानकारी न भेजें।</p>
      <form (ngSubmit)="ask()">
        <label for="question" class="form-label">आपका प्रश्न</label>
        <textarea id="question" name="question" [(ngModel)]="question" class="form-control" rows="4" maxlength="1000" required></textarea>
        <button class="btn btn-primary mt-3" type="submit" [disabled]="loading() || !question.trim()">{{ loading() ? 'उत्तर तैयार हो रहा है…' : 'प्रश्न पूछें' }}</button>
      </form>
      @if (error()) { <p class="alert alert-danger mt-3" role="alert">{{ error() }}</p> }
      @if (result(); as answer) {
        <section class="card card-body mt-4" aria-live="polite">
          <h2 class="h4">AI उत्तर</h2>
          <p style="white-space: pre-wrap">{{ answer.answer }}</p>
          <h3 class="h5">उपयोग के लिए उपलब्ध सार्वजनिक स्रोत</h3>
          <p class="small text-muted">कोष्ठक में ID से उत्तर की जाँच करें। सूची में दिए स्रोत ज़रूरी नहीं कि सभी उत्तर में उद्धृत हुए हों।</p>
          @if (answer.sources.length) {
            <ul>@for (source of answer.sources; track source.id) { <li>[{{ source.id }}] <a [routerLink]="['/creativity', source.id]">{{ source.title }}</a> ({{ source.type }})</li> }</ul>
          } @else { <p>संबंधित हाल की सार्वजनिक रचना नहीं मिली; उत्तर सामान्य AI ज्ञान पर आधारित है।</p> }
        </section>
      }
    </main>
  `
})
export class QuestionsComponent {
  private readonly api = inject(AssistantMessagingService);
  question = '';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly result = signal<QuestionAnswer | null>(null);

  ask(): void {
    if (this.loading() || !this.question.trim() || this.question.length > 1000) return;
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.api.ask(this.question.trim()).subscribe({
      next: result => { this.result.set(result); this.loading.set(false); },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(error instanceof HttpErrorResponse && error.status === 409
          ? 'उत्तर तैयार करते समय स्रोत बदल गया। कृपया फिर पूछें।'
          : 'AI उत्तर अभी उपलब्ध नहीं है। कृपया बाद में प्रयास करें।');
      }
    });
  }
}
