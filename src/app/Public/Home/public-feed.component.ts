import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PublicComment, PublicCreativity, Reaction } from '../../Models/interfaces/public-creativity.model';
import { CreativityType } from '../../Models/interfaces/creativity.data';
import { PublicCreativityService } from '../../Services/public-creativity.service';
import { CreationMediaComponent } from '../../Shared/creation-media.component';
import { CreativityRecommendationsComponent } from './creativity-recommendations.component';

interface ReplyState {
  comments: PublicComment[];
  loading: boolean;
  hasMore: boolean;
  error: string;
}

interface InteractionState {
  comments: PublicComment[];
  replies: Record<number, ReplyState>;
  replyTo: PublicComment | null;
  name: string;
  content: string;
  commentsVisible: boolean;
  commentsLoading: boolean;
  hasMoreComments: boolean;
  submitting: boolean;
  liking: boolean;
  error: string;
}

@Component({
  selector: 'app-public-feed',
  imports: [CommonModule, FormsModule, RouterLink, CreationMediaComponent, CreativityRecommendationsComponent],
  templateUrl: './public-feed.component.html',
  styleUrl: './public-feed.component.scss'
})
export class PublicFeedComponent implements OnInit {
  items: PublicCreativity[] = [];
  states: Record<number, InteractionState> = {};
  loading = false;
  hasMore = false;
  error = '';
  visitorId = '';
  storageUnavailable = false;
  itemId?: number;
  selectedType?: CreativityType;
  readonly types: { value?: CreativityType; label: string }[] = [
    { label: 'सभी रचनाएँ' }, { value: 'Poetry', label: 'कविता' }, { value: 'Story', label: 'कहानी' },
    { value: 'Song', label: 'गीत' }, { value: 'VisualArt', label: 'चित्रकला' },
    { value: 'Photography', label: 'फ़ोटोग्राफ़ी' }, { value: 'Other', label: 'अन्य' }
  ];
  readonly reactions: { value: Reaction; symbol: string; label: string }[] = [
    { value: 'Like', symbol: '👍', label: 'पसंद' }, { value: 'Love', symbol: '❤️', label: 'प्रेम' },
    { value: 'Angry', symbol: '😠', label: 'गुस्सा' }, { value: 'Wow', symbol: '😮', label: 'वाह' },
    { value: 'Proud', symbol: '🥹', label: 'गर्व' }, { value: 'JayHind', symbol: '🇮🇳', label: 'जय हिंद' },
    { value: 'Sorrow', symbol: '😢', label: 'दुःख' }
  ];
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly api = inject(PublicCreativityService);
  private readonly route = inject(ActivatedRoute);
  private feedRequest?: Subscription;
  pickerFor: number | null = null;
  private pressTimer?: ReturnType<typeof setTimeout>;
  private longPressed = false;
  static readonly longPressMs = 500;

  ngOnInit(): void {
    try {
      const key = 'creativity-visitor-id';
      this.visitorId = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, this.visitorId);
    } catch {
      this.visitorId = crypto.randomUUID();
      this.storageUnavailable = true;
    }
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.feedRequest?.unsubscribe();
      this.loading = false;
      this.hasMore = false;
      this.states = {};
      const value = params.get('id');
      this.itemId = value === null ? undefined : Number(value);
      if (value !== null && (!Number.isSafeInteger(this.itemId) || this.itemId! <= 0)) {
        this.items = [];
        this.error = 'रचना नहीं मिली।';
        this.changeDetector.markForCheck();
        return;
      }
      this.items = [];
      this.load();
    });
  }

  load(): void {
    if (this.loading) return;
    this.loading = true;
    this.error = '';
    this.feedRequest = this.api.feed(this.visitorId, this.items.length, this.itemId, this.selectedType).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: items => {
        this.items = [...this.items, ...items];
        for (const item of items) this.states[item.id] = { comments: [], replies: {}, replyTo: null, name: '', content: '', commentsVisible: false, commentsLoading: false, hasMoreComments: false, submitting: false, liking: false, error: '' };
        this.hasMore = this.itemId === undefined && items.length === 20;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'रचनाएँ लोड नहीं हो सकीं। कृपया दोबारा प्रयास करें।';
        this.loading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  selectType(type?: CreativityType): void {
    if (this.itemId !== undefined || this.selectedType === type) return;
    this.feedRequest?.unsubscribe();
    this.loading = false;
    this.items = [];
    this.states = {};
    this.hasMore = false;
    this.selectedType = type;
    this.load();
  }

  setReaction(item: PublicCreativity, reaction: Reaction): void {
    const state = this.states[item.id];
    if (state.liking) return;
    state.liking = true;
    state.error = '';
    const previous = item.reaction;
    const selected = previous === reaction ? null : reaction;
    this.api.react(item.id, this.visitorId, selected).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        if (previous) item.reactionCounts[previous] = Math.max(0, (item.reactionCounts[previous] || 0) - 1);
        if (selected) item.reactionCounts[selected] = (item.reactionCounts[selected] || 0) + 1;
        if (!previous && selected) item.likeCount++;
        if (previous && !selected) item.likeCount--;
        item.reaction = selected;
        item.liked = selected !== null;
        state.liking = false;
        this.changeDetector.markForCheck();
      },
      error: () => { state.error = 'प्रतिक्रिया सहेजी नहीं जा सकी। कृपया दोबारा प्रयास करें।'; state.liking = false; this.changeDetector.markForCheck(); }
    });
  }

  reactionOf(item: PublicCreativity) {
    return this.reactions.find(r => r.value === item.reaction) ?? this.reactions[0];
  }

  topReactions(item: PublicCreativity): string[] {
    return this.reactions
      .filter(r => (item.reactionCounts[r.value] || 0) > 0)
      .sort((a, b) => (item.reactionCounts[b.value] || 0) - (item.reactionCounts[a.value] || 0))
      .slice(0, 3)
      .map(r => r.symbol);
  }

  pressStart(item: PublicCreativity): void {
    this.longPressed = false;
    clearTimeout(this.pressTimer);
    this.pressTimer = setTimeout(() => {
      this.longPressed = true;
      this.pickerFor = item.id;
      this.changeDetector.markForCheck();
    }, PublicFeedComponent.longPressMs);
  }

  pressEnd(): void {
    clearTimeout(this.pressTimer);
  }

  onLikeClick(item: PublicCreativity): void {
    if (this.longPressed) {
      this.longPressed = false;
      return;
    }
    this.pickerFor = null;
    this.setReaction(item, item.reaction ?? 'Like');
  }

  choose(item: PublicCreativity, reaction: Reaction): void {
    this.pickerFor = null;
    if (item.reaction !== reaction) this.setReaction(item, reaction);
  }

  onKey(item: PublicCreativity, event: KeyboardEvent): void {
    if (event.key === 'ArrowUp' || event.key === 'ContextMenu') {
      event.preventDefault();
      this.pickerFor = item.id;
    } else if (event.key === 'Escape') {
      this.pickerFor = null;
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  closePickerOnOutsideClick(event: Event): void {
    if (this.pickerFor !== null && !(event.target as HTMLElement | null)?.closest?.('.reaction-area')) {
      this.pickerFor = null;
      this.changeDetector.markForCheck();
    }
  }

  toggleComments(item: PublicCreativity): void {
    const state = this.states[item.id];
    state.commentsVisible = !state.commentsVisible;
    if (state.commentsVisible && state.comments.length === 0) this.loadComments(item, true);
  }

  loadComments(item: PublicCreativity, reset = false): void {
    const state = this.states[item.id];
    if (state.commentsLoading || state.submitting) return;
    state.commentsLoading = true;
    state.error = '';
    this.api.comments(item.id, reset ? 0 : state.comments.length).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: comments => {
        state.comments = reset ? comments : [...state.comments, ...comments];
        if (reset) state.replies = {};
        state.hasMoreComments = comments.length === 20;
        state.commentsLoading = false;
        for (const comment of comments) {
          state.replies[comment.id] = { comments: [], loading: false, hasMore: false, error: '' };
          this.loadReplies(item, comment.id);
        }
        this.changeDetector.markForCheck();
      },
      error: () => { state.error = 'टिप्पणियाँ लोड नहीं हो सकीं।'; state.commentsLoading = false; this.changeDetector.markForCheck(); }
    });
  }

  loadReplies(item: PublicCreativity, parentId: number, reset = false): void {
    const state = this.states[item.id];
    const thread = state.replies[parentId];
    if (thread.loading || state.submitting) return;
    thread.loading = true;
    thread.error = '';
    this.api.comments(item.id, reset ? 0 : thread.comments.length, parentId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: replies => { thread.comments = reset ? replies : [...thread.comments, ...replies]; thread.hasMore = replies.length === 20; thread.loading = false; this.changeDetector.markForCheck(); },
      error: () => { thread.error = 'जवाब लोड नहीं हो सके।'; thread.loading = false; this.changeDetector.markForCheck(); }
    });
  }

  addComment(item: PublicCreativity): void {
    const state = this.states[item.id];
    const name = state.name.trim();
    const content = state.content.trim();
    if (!name || !content || state.submitting || state.commentsLoading || (state.replyTo && state.replies[state.replyTo.id].loading)) return;
    state.submitting = true;
    state.error = '';
    const parentId = state.replyTo?.id;
    this.api.comment(item.id, name, content, parentId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: comment => {
        state.submitting = false;
        if (parentId !== undefined) {
          this.loadReplies(item, parentId, true);
        } else {
          state.comments.unshift(comment);
          state.replies[comment.id] = { comments: [], loading: false, hasMore: false, error: '' };
        }
        state.replyTo = null;
        state.content = '';
        item.commentCount++;
        state.submitting = false;
        this.changeDetector.markForCheck();
      },
      error: () => { state.error = 'टिप्पणी सहेजी नहीं जा सकी। कृपया दोबारा प्रयास करें।'; state.submitting = false; this.changeDetector.markForCheck(); }
    });
  }

  shareUrl(item: PublicCreativity, platform: 'whatsapp' | 'facebook' | 'x'): string {
    const url = encodeURIComponent(new URL(`creativity/${item.id}`, document.baseURI).href);
    const text = encodeURIComponent(item.title);
    if (platform === 'whatsapp') return `https://wa.me/?text=${text}%0A%0A${url}`;
    if (platform === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    return `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
  }
}
