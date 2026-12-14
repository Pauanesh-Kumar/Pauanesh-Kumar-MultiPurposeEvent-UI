import { HttpClient } from '@angular/common/http';
import { Component, Input, inject, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ApiEnvelope } from '../../../Models/interfaces/creativity-dto.model';

@Component({
  selector: 'app-writing-review',
  standalone: true,
  template: `
    <section class="border rounded p-3 mb-3" aria-label="AI लेखन सुझाव">
      <h2 class="h5">AI लेखन सुझाव</h2>
      <p class="small text-muted">बटन दबाने पर आपकी मौजूदा रचना AI सेवा को भेजी जाएगी, भले ही वह निजी या ड्राफ्ट हो। संवेदनशील जानकारी न भेजें। सुझाव गलत हो सकते हैं; रचना अपने आप नहीं बदलेगी।</p>
      <button type="button" class="btn btn-outline-primary" (click)="review()" [disabled]="loading() || !text.trim() || text.length > 20000">
        {{ loading() ? 'सुझाव प्राप्त हो रहे हैं…' : 'AI से सुझाव लें' }}
      </button>
      @if (error()) { <p class="text-danger mt-2" role="alert">{{ error() }}</p> }
      @if (suggestion()) {
        <div class="mt-3" aria-live="polite">
          <h3 class="h6">{{ submittedText === text ? 'सुझाव' : 'पिछले पाठ के लिए सुझाव' }}</h3>
          <p style="white-space: pre-wrap">{{ suggestion() }}</p>
        </div>
      }
    </section>
  `
})
export class WritingReviewComponent {
  @Input({ required: true }) text = '';
  private readonly http = inject(HttpClient);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly suggestion = signal('');
  submittedText = '';

  review(): void {
    if (this.loading() || !this.text.trim() || this.text.length > 20000) return;
    this.loading.set(true);
    this.error.set('');
    this.suggestion.set('');
    this.submittedText = this.text;
    this.http.post<ApiEnvelope<{ suggestion: string }>>(`${environment.apiAddress}/writing-assistant/review`, { text: this.submittedText }).subscribe({
      next: response => {
        this.loading.set(false);
        if (!response?.Success || !response.Data?.suggestion) {
          this.error.set('AI सुझाव उपलब्ध नहीं हैं। कृपया फिर प्रयास करें।');
          return;
        }
        this.suggestion.set(response.Data.suggestion);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('AI सुझाव उपलब्ध नहीं हैं। कृपया फिर प्रयास करें।');
      }
    });
  }
}
