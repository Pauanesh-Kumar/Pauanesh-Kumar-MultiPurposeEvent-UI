import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { AssistantMessagingService, ChatMessage, ChatUser } from '../../Services/assistant-messaging.service';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="container py-5">
      <h1>निजी संदेश</h1>
      <p>नाम से उपयोगकर्ता खोजें। केवल दोनों प्रतिभागी संदेश देख सकते हैं। संदेश AI को नहीं भेजे जाते।</p>
      @if (error()) { <p class="alert alert-danger" role="alert">{{ error() }}</p> }
      <div class="row g-4">
        <section class="col-md-4" aria-label="उपयोगकर्ता और बातचीत">
          <form (ngSubmit)="search()" class="d-flex gap-2">
            <label for="user-search" class="visually-hidden">नाम खोजें</label>
            <input id="user-search" name="query" [(ngModel)]="query" class="form-control" maxlength="100" placeholder="नाम खोजें">
            <button type="submit" class="btn btn-outline-primary" [disabled]="query.trim().length < 2">खोजें</button>
          </form>
          @if (searched()) {
            <h2 class="h5 mt-3">खोज परिणाम</h2>
            @if (!results().length) { <p>कोई उपयोगकर्ता नहीं मिला।</p> }
            @for (user of results(); track user.id) { <button type="button" class="btn btn-light d-block w-100 text-start mb-1" (click)="select(user)">{{ user.name }} (#{{ user.id }})</button> }
          }
          <h2 class="h5 mt-4">बातचीत</h2>
          @for (user of conversations(); track user.id) { <button type="button" class="btn btn-light d-block w-100 text-start mb-1" (click)="select(user)">{{ user.name }} (#{{ user.id }})</button> }
        </section>
        <section class="col-md-8" aria-label="संदेश">
          @if (selected(); as peer) {
            <div class="d-flex justify-content-between align-items-center gap-2">
              <h2 class="h4">{{ peer.name }} (#{{ peer.id }})</h2>
              <button type="button" class="btn btn-outline-danger btn-sm" (click)="removeConversation()" [disabled]="busy()">मेरी बातचीत हटाएँ</button>
            </div>
            <p class="small text-muted">हटाने पर आपकी प्रति हटेगी; दूसरे व्यक्ति की प्रति बनी रहेगी।</p>
            @if (canLoadOlder()) { <button type="button" class="btn btn-outline-secondary btn-sm mb-2" (click)="loadOlder()" [disabled]="loadingOlder()">पुराने संदेश</button> }
            <div class="border rounded p-3 mb-3" style="min-height: 200px; max-height: 480px; overflow-y: auto" aria-live="polite">
              @for (message of messages(); track message.id) {
                <div class="mb-3" [class.text-end]="message.senderId !== peer.id">
                  <strong>{{ message.senderId === peer.id ? peer.name : 'आप' }}</strong>
                  <p class="mb-1" style="white-space: pre-wrap; overflow-wrap: anywhere">{{ message.content }}</p>
                </div>
              } @empty { <p>अभी कोई संदेश नहीं है।</p> }
            </div>
            <form (ngSubmit)="send()">
              <label for="message" class="form-label">संदेश</label>
              <textarea id="message" name="message" [(ngModel)]="draft" class="form-control" maxlength="2000" rows="3"></textarea>
              <button type="submit" class="btn btn-primary mt-2" [disabled]="busy() || !draft.trim()">भेजें</button>
            </form>
          } @else { <p>बातचीत शुरू करने के लिए उपयोगकर्ता चुनें।</p> }
        </section>
      </div>
    </main>
  `
})
export class MessagesComponent {
  private readonly api = inject(AssistantMessagingService);
  private readonly destroyRef = inject(DestroyRef);
  readonly error = signal('');
  readonly selected = signal<ChatUser | null>(null);
  readonly conversations = signal<ChatUser[]>([]);
  readonly results = signal<ChatUser[]>([]);
  readonly messages = signal<ChatMessage[]>([]);
  readonly searched = signal(false);
  readonly busy = signal(false);
  readonly loadingOlder = signal(false);
  readonly canLoadOlder = signal(false);
  query = '';
  draft = '';
  private selectionVersion = 0;

  constructor() {
    this.refreshConversations();
    const timer = setInterval(() => {
      if (!this.busy()) {
        this.refreshConversations();
        if (this.selected()) this.refreshMessages();
      }
    }, 10000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  search(): void {
    const query = this.query.trim();
    if (query.length < 2 || query.length > 100) return;
    this.error.set('');
    this.api.search(query).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: users => { this.results.set(users); this.searched.set(true); },
      error: () => this.error.set('उपयोगकर्ता खोज नहीं सके। कृपया फिर प्रयास करें।')
    });
  }

  select(user: ChatUser): void {
    this.selectionVersion++;
    this.selected.set(user);
    this.messages.set([]);
    this.canLoadOlder.set(false);
    this.draft = '';
    this.error.set('');
    this.refreshMessages();
  }

  refreshConversations(): void {
    this.api.conversations().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: users => this.conversations.set(users),
      error: () => this.error.set('बातचीत लोड नहीं हो सकी।')
    });
  }

  refreshMessages(): void {
    const peer = this.selected();
    if (!peer) return;
    const version = this.selectionVersion;
    this.api.messages(peer.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: messages => {
        if (version !== this.selectionVersion) return;
        const existing = this.messages();
        if (!existing.length) this.canLoadOlder.set(messages.length === 50);
        const merged = new Map([...existing, ...messages].map(message => [message.id, message]));
        this.messages.set([...merged.values()].sort((a, b) => a.id - b.id));
      },
      error: () => { if (version === this.selectionVersion) this.error.set('संदेश लोड नहीं हो सके।'); }
    });
  }

  loadOlder(): void {
    const peer = this.selected();
    const first = this.messages()[0];
    if (!peer || !first || this.loadingOlder()) return;
    const version = this.selectionVersion;
    this.loadingOlder.set(true);
    this.api.messages(peer.id, first.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: older => {
        this.loadingOlder.set(false);
        if (version !== this.selectionVersion) return;
        this.messages.set([...older, ...this.messages()]);
        this.canLoadOlder.set(older.length === 50);
      },
      error: () => { this.loadingOlder.set(false); this.error.set('पुराने संदेश लोड नहीं हो सके।'); }
    });
  }

  send(): void {
    const peer = this.selected();
    const content = this.draft.trim();
    if (!peer || !content || content.length > 2000 || this.busy()) return;
    const version = this.selectionVersion;
    this.busy.set(true);
    this.api.send(peer.id, content).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: message => {
        this.busy.set(false);
        if (version === this.selectionVersion) {
          if (this.draft.trim() === content) this.draft = '';
          this.messages.update(messages => [...messages.filter(item => item.id !== message.id), message].sort((a, b) => a.id - b.id));
          this.error.set('');
        }
        this.refreshConversations();
      },
      error: () => { this.busy.set(false); this.error.set('संदेश भेजा नहीं जा सका। कृपया फिर प्रयास करें।'); }
    });
  }

  removeConversation(): void {
    const peer = this.selected();
    if (!peer || this.busy() || !confirm('अपनी बातचीत हटाएँ? दूसरे व्यक्ति के संदेश नहीं हटेंगे।')) return;
    this.selectionVersion++;
    const version = this.selectionVersion;
    this.busy.set(true);
    this.api.deleteConversation(peer.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.busy.set(false);
        if (version === this.selectionVersion) { this.messages.set([]); this.selected.set(null); }
        this.refreshConversations();
      },
      error: () => { this.busy.set(false); this.error.set('बातचीत हटाई नहीं जा सकी। कृपया फिर प्रयास करें।'); }
    });
  }
}
