import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AiStatus, CreativityFeedbackSummary } from '../../../Models/interfaces/creativity-dto.model';
import { CreativityService } from '../../../Services/creativity-api.service';

const REACTIONS: { value: string; symbol: string; label: string }[] = [
  { value: 'Like', symbol: '👍', label: 'पसंद' }, { value: 'Love', symbol: '❤️', label: 'प्रेम' },
  { value: 'Wow', symbol: '😮', label: 'वाह' }, { value: 'Proud', symbol: '🥹', label: 'गर्व' },
  { value: 'JayHind', symbol: '🇮🇳', label: 'जय हिंद' }, { value: 'Sorrow', symbol: '😢', label: 'दुःख' },
  { value: 'Angry', symbol: '😠', label: 'गुस्सा' }
];

const SENTIMENTS: Record<string, { label: string; color: string }> = {
  Positive: { label: 'सकारात्मक', color: '#2e9e5b' },
  Neutral: { label: 'तटस्थ', color: '#8a94a6' },
  Negative: { label: 'नकारात्मक', color: '#d9534f' },
  Emotional: { label: 'भावुक', color: '#6f7fd8' },
  None: { label: 'अभी कोई प्रतिक्रिया नहीं', color: '#8a94a6' }
};

const AI_MESSAGES: Record<AiStatus, string> = {
  Available: '',
  NotConfigured: 'AI सेवा कॉन्फ़िगर नहीं है, इसलिए टिप्पणियों का विश्लेषण उपलब्ध नहीं है।',
  ModelNotTrained: 'AI सेंटिमेंट मॉडल अभी प्रशिक्षित नहीं है। प्रशिक्षण के बाद टिप्पणियों का विश्लेषण दिखेगा।',
  RateLimited: 'AI सेवा की सीमा पूरी हो गई है। कुछ देर बाद पुनः प्रयास करें।',
  Unavailable: 'AI सेवा अभी उपलब्ध नहीं है। कुछ देर बाद पुनः प्रयास करें।'
};

@Component({
  selector: 'app-creativity-summary',
  imports: [CommonModule, RouterLink],
  template: `
    <section class="summary container py-4" aria-labelledby="summary-heading">
      <a routerLink="/user/creativity/view" class="btn btn-link px-0">← मेरी रचनाएँ</a>
      @if (loading) { <p role="status">सारांश लोड हो रहा है...</p> }
      @if (error) { <div class="alert alert-danger" role="alert">{{ error }} <button type="button" class="btn btn-sm btn-outline-danger" (click)="load()">पुनः प्रयास करें</button></div> }
      @if (summary; as s) {
        <h2 id="summary-heading" class="mb-1">दर्शक सारांश</h2>
        <p class="text-muted">{{ s.title }}</p>

        <div class="stats">
          <div class="stat"><strong>{{ s.totalReactions }}</strong><span>प्रतिक्रियाएँ</span></div>
          <div class="stat"><strong>{{ s.totalComments }}</strong><span>टिप्पणियाँ</span></div>
          <div class="stat" [style.border-color]="sentiment(s.reactionSentiment).color"><strong [style.color]="sentiment(s.reactionSentiment).color">{{ sentiment(s.reactionSentiment).label }}</strong><span>प्रतिक्रिया-आधारित भाव</span></div>
        </div>

        <div class="grid">
          <div class="panel">
            <h3>प्रतिक्रियाएँ</h3>
            @for (r of reactions; track r.value) {
              <div class="bar-row">
                <span class="bar-label"><span aria-hidden="true">{{ r.symbol }}</span> {{ r.label }}</span>
                <div class="bar" role="img" [attr.aria-label]="r.label + ' ' + count(s, r.value)"><div [style.width.%]="percent(count(s, r.value), s.totalReactions)"></div></div>
                <span class="bar-count">{{ count(s, r.value) }}</span>
              </div>
            }
          </div>

          <div class="panel">
            <h3>टिप्पणी भाव विश्लेषण (AI)</h3>
            <p class="small text-muted">यह अनुमान है, निश्चित तथ्य नहीं। मिली-जुली या अस्पष्ट टिप्पणियों में परिणाम गलत हो सकते हैं।</p>
            @if (aiMessage) { <p class="alert alert-warning" role="status">{{ aiMessage }}</p> }
            @if (analysed > 0) {
              <div class="donut-wrap">
                <div class="donut" [style.background]="donut" role="img" aria-label="टिप्पणी भाव का वितरण"></div>
                <ul class="legend">
                  @for (key of sentimentKeys; track key) {
                    <li><i [style.background]="sentiment(key).color"></i>{{ sentiment(key).label }}: {{ s.aiSentimentCounts[key] || 0 }}</li>
                  }
                </ul>
              </div>
              @if (s.aiOverallSentiment) { <p>कुल मिलाकर: <strong [style.color]="sentiment(s.aiOverallSentiment).color">{{ sentiment(s.aiOverallSentiment).label }}</strong></p> }
            }
            @if (s.pendingComments > 0 && s.aiStatus === 'Available') { <p class="text-muted">{{ s.pendingComments }} टिप्पणियों का विश्लेषण जारी है; परिणाम अपने आप अपडेट होंगे।</p> }
          </div>
        </div>

        <div class="panel mt-3">
          <h3>दर्शकों की टिप्पणियाँ</h3>
          @if (!s.comments.length) { <p class="text-muted">अभी कोई टिप्पणी नहीं है।</p> }
          @for (c of s.comments; track c.id) {
            <div class="comment">
              <div><strong>{{ c.name }}</strong> <small class="text-muted">{{ c.createdAt | date:'medium' }}</small>
                @if (c.label) { <span class="chip" [style.background]="sentiment(c.label).color">{{ sentiment(c.label).label }}</span> }
              </div>
              <p class="mb-0">{{ c.content }}</p>
            </div>
          }
        </div>
      }
    </section>`,
  styles: [`
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin: 1rem 0; }
    .stat { background: #fff; border: 2px solid #e1e6f0; border-radius: 1rem; padding: 1rem; text-align: center; box-shadow: 0 4px 14px #182f4b14; }
    .stat strong { display: block; font-size: 1.6rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .panel { background: #fff; border-radius: 1rem; padding: 1.2rem; box-shadow: 0 4px 14px #182f4b14; }
    .bar-row { display: grid; grid-template-columns: 110px 1fr 36px; align-items: center; gap: .5rem; margin-bottom: .4rem; }
    .bar { background: #eef1f7; border-radius: 1rem; height: .7rem; overflow: hidden; }
    .bar div { height: 100%; background: linear-gradient(90deg, #4c7be0, #7a5fd6); }
    .bar-count { text-align: right; font-variant-numeric: tabular-nums; }
    .donut-wrap { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
    .donut { width: 140px; height: 140px; border-radius: 50%; -webkit-mask: radial-gradient(circle 42px, transparent 98%, #000 100%); mask: radial-gradient(circle 42px, transparent 98%, #000 100%); }
    .legend { list-style: none; padding: 0; margin: 0; }
    .legend i { display: inline-block; width: .8rem; height: .8rem; border-radius: 50%; margin-right: .5rem; }
    .comment { border-bottom: 1px solid #e8ebf2; padding: .6rem 0; overflow-wrap: anywhere; }
    .chip { color: #fff; font-size: .75rem; padding: .1rem .55rem; border-radius: 1rem; margin-left: .4rem; }
  `]
})
export class CreativitySummaryComponent implements OnInit {
  summary?: CreativityFeedbackSummary;
  loading = false;
  error = '';
  readonly reactions = REACTIONS;
  readonly sentimentKeys = ['Positive', 'Neutral', 'Negative'];

  private continuations = 0;
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CreativityService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);

  get analysed(): number {
    return this.sentimentKeys.reduce((sum, key) => sum + (this.summary?.aiSentimentCounts[key] || 0), 0);
  }

  get aiMessage(): string {
    return this.summary ? AI_MESSAGES[this.summary.aiStatus] ?? '' : '';
  }

  get donut(): string {
    const total = this.analysed;
    let start = 0;
    const stops = this.sentimentKeys.map(key => {
      const end = start + ((this.summary?.aiSentimentCounts[key] || 0) / total) * 100;
      const stop = `${SENTIMENTS[key].color} ${start}% ${end}%`;
      start = end;
      return stop;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }

  ngOnInit(): void {
    this.load();
  }

  load(continuation = false): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(id) || id <= 0) {
      this.error = 'रचना नहीं मिली।';
      return;
    }
    if (!continuation) {
      this.loading = true;
      this.continuations = 0;
    }
    this.error = '';
    this.api.getFeedbackSummary(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: summary => {
        this.summary = summary;
        this.loading = false;
        this.changeDetector.markForCheck();
        // The server analyses a small batch per request, so keep asking until every comment is done.
        if (summary.pendingComments > 0 && summary.aiStatus === 'Available' && this.continuations < 40) {
          this.continuations++;
          this.load(true);
        }
      },
      error: err => {
        this.error = err?.status === 404 ? 'रचना नहीं मिली या यह आपकी नहीं है।' : 'सारांश लोड नहीं हो सका।';
        this.loading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  sentiment(key: string) {
    return SENTIMENTS[key] ?? SENTIMENTS['Neutral'];
  }

  count(summary: CreativityFeedbackSummary, key: string): number {
    return summary.reactionCounts[key] || 0;
  }

  percent(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }
}
