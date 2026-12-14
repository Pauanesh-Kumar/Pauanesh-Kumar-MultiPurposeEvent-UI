import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { environment } from '../../environments/environment';
import { ApiEnvelope } from '../Models/interfaces/creativity-dto.model';

interface MediaInfo { fileName: string; contentType: string; }

@Component({
  selector: 'app-creation-media',
  standalone: true,
  template: `
    @if (error()) { <p class="text-danger" role="alert">{{ error() }}</p> }
    @if (media(); as item) {
      <div class="my-3">
        <p>{{ item.fileName }}</p>
        @if (!url()) {
          <button type="button" class="btn btn-outline-primary btn-sm" (click)="show()" [disabled]="loading()">{{ loading() ? 'मीडिया लोड हो रहा है…' : 'मीडिया देखें' }}</button>
        } @else if (item.contentType.startsWith('image/')) {
          <img [src]="url()" [alt]="item.fileName" (error)="loadError()" style="max-width:100%;max-height:36rem">
        } @else if (item.contentType.startsWith('video/')) {
          <video [src]="url()" (error)="loadError()" controls preload="metadata" style="max-width:100%"></video>
        } @else {
          <a [href]="url()" [download]="item.fileName" target="_blank" rel="noopener noreferrer">दस्तावेज़ डाउनलोड करें</a>
        }
      </div>
    }
  `
})
export class CreationMediaComponent implements OnInit {
  @Input({ required: true }) id!: number;
  @Input() isPublic = false;
  readonly media = signal<MediaInfo | null>(null);
  readonly url = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private objectUrl = '';

  ngOnInit(): void {
    this.http.get<ApiEnvelope<{ media: MediaInfo | null }>>(this.baseUrl).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (!response?.Success || !response.Data) { this.error.set('मीडिया की जानकारी लोड नहीं हो सकी।'); return; }
        this.media.set(response.Data.media);
      },
      error: () => this.error.set('मीडिया की जानकारी लोड नहीं हो सकी।')
    });
    this.destroyRef.onDestroy(() => { if (this.objectUrl) URL.revokeObjectURL(this.objectUrl); });
  }

  show(): void {
    if (this.isPublic) { this.url.set(`${this.baseUrl}/content`); return; }
    this.loading.set(true);
    this.http.get(`${this.baseUrl}/content`, { responseType: 'blob' }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: blob => {
        this.objectUrl = URL.createObjectURL(blob);
        this.url.set(this.objectUrl);
        this.loading.set(false);
      },
      error: () => { this.loading.set(false); this.loadError(); }
    });
  }

  loadError(): void { this.error.set('मीडिया उपलब्ध नहीं है। पेज दोबारा खोलें।'); }
  private get baseUrl(): string { return `${environment.apiAddress}/Creativity/${this.id}/media`; }
}
