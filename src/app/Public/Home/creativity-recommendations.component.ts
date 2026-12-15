import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiEnvelope } from '../../Models/interfaces/creativity-dto.model';

interface CreativityRecommendation { id: number; title: string; authorName: string; category: string | null; }
interface RecommendationResponse { mode: 'recent' | 'similar'; modelStatus: 'initializing' | 'ready' | 'unavailable'; items: CreativityRecommendation[]; }

@Component({
  selector: 'app-creativity-recommendations',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card shadow-sm mb-4 p-3" aria-labelledby="recommended-heading">
      <div class="d-flex justify-content-between align-items-center gap-2">
        <h2 id="recommended-heading" class="h4 mb-0">आपके लिए कविताएँ</h2>
        <button type="button" class="btn btn-outline-primary btn-sm" (click)="load()" [disabled]="loading()">अपडेट करें</button>
      </div>
      @if (loading()) { <p class="mt-2 mb-0" role="status">सुझाव लोड हो रहे हैं…</p> }
      @if (error()) { <p class="text-danger mt-2 mb-0" role="alert">{{ error() }}</p> }
      @if (result(); as data) {
        @if (data.modelStatus === 'unavailable') { <p class="text-warning mt-2" role="status">AI मॉडल अपडेट नहीं हो सका; सुझाव पुराने हो सकते हैं।</p> }
        @if (data.modelStatus === 'initializing') { <p class="text-muted mt-2" role="status">AI मॉडल तैयार हो रहा है।</p> }
        <p class="text-muted mt-2 mb-2">{{ data.mode === 'similar' ? 'आपकी इस ब्राउज़र की पसंद से मिलती कविताएँ।' : 'नई सार्वजनिक कविताएँ; पसंद दर्ज करने पर मिलते-जुलते सुझाव मिल सकते हैं।' }}</p>
        @if (data.items.length === 0) { <p class="mb-0">अभी कोई नई सार्वजनिक कविता उपलब्ध नहीं है।</p> }
        <ul class="list-unstyled mb-0">
          @for (item of data.items; track item.id) {
            <li class="border-top py-2"><a [routerLink]="['/creativity', item.id]">{{ item.title }}</a> — {{ item.authorName }} @if (item.category) { · {{ item.category }} }</li>
          }
        </ul>
      }
    </section>
  `
})
export class CreativityRecommendationsComponent implements OnInit {
  @Input({ required: true }) visitorId = '';
  readonly result = signal<RecommendationResponse | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void { this.load(); }

  load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    const params = new HttpParams().set('visitorId', this.visitorId);
    this.http.get<ApiEnvelope<RecommendationResponse>>(`${environment.apiAddress}/creativity-recommendations`, { params })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: response => {
          this.loading.set(false);
          if (!response?.Success || !response.Data) { this.error.set('कविता सुझाव उपलब्ध नहीं हैं।'); return; }
          this.result.set(response.Data);
        },
        error: () => { this.loading.set(false); this.error.set('कविता सुझाव लोड नहीं हो सके। कृपया फिर प्रयास करें।'); }
      });
  }
}
