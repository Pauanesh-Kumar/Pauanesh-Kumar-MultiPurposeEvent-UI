import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PublicFeedComponent } from './public-feed.component';

describe('PublicFeedComponent', () => {
  const url = `${environment.apiAddress}/public-creativity`;
  const visitor = 'f137a275-51fe-42a9-9f4e-e55e64ca7eb0';
  const item = { id: 8, authorId: 2, authorName: 'Writer', type: 'Poetry', title: 'Poem', content: 'Text', category: null, mediaUrl: null, createdAt: '2026-01-01T00:00:00Z', likeCount: 1, commentCount: 0, liked: false, reaction: null, reactionCounts: {} };
  let http: HttpTestingController;
  let originalVisitor: string | null;
  let params: BehaviorSubject<ParamMap>;

  beforeEach(async () => {
    params = new BehaviorSubject(convertToParamMap({ id: '8' }));
    originalVisitor = localStorage.getItem('creativity-visitor-id');
    localStorage.setItem('creativity-visitor-id', visitor);
    await TestBed.configureTestingModule({
      imports: [PublicFeedComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: params } }]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    for (const request of http.match(r => /\/Creativity\/\d+\/media$/.test(r.url))) {
      request.flush({ Success: true, Data: { media: null }, Message: '' });
    }
    for (const request of http.match(r => r.url.endsWith('/creativity-recommendations'))) {
      request.flush({ Success: true, Data: { mode: 'recent', items: [] }, Message: '' });
    }
    http.verify();
    if (originalVisitor === null) localStorage.removeItem('creativity-visitor-id');
    else localStorage.setItem('creativity-visitor-id', originalVisitor);
  });

  it('loads the shared item and persists a like and comment', () => {
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    const feed = http.expectOne(r => r.url === url && r.params.get('id') === '8' && r.params.get('visitorId') === visitor);
    feed.flush({ Success: true, Data: [{ ...item }], Message: '' });
    const component = fixture.componentInstance;
    const loaded = component.items[0];
    component.setReaction(loaded, 'Love');
    const like = http.expectOne(`${url}/8/reaction`);
    expect(like.request.body).toEqual({ visitorId: visitor, reaction: 'Love' });
    like.flush({ Success: true, Data: { reaction: 'Love' }, Message: '' });
    expect(loaded.liked).toBeTrue();
    expect(loaded.likeCount).toBe(2);
    component.toggleComments(loaded);
    http.expectOne(r => r.url === `${url}/8/comments` && r.method === 'GET').flush({ Success: true, Data: [], Message: '' });
    component.states[8].name = ' Reader ';
    component.states[8].content = ' Lovely ';
    component.addComment(loaded);
    const comment = http.expectOne(r => r.url === `${url}/8/comments` && r.method === 'POST');
    expect(comment.request.body).toEqual({ name: 'Reader', content: 'Lovely' });
    comment.flush({ Success: true, Data: { id: 1, name: 'Reader', content: 'Lovely', createdAt: '2026-01-01T00:00:00Z' }, Message: '' });
    expect(component.states[8].comments[0].content).toBe('Lovely');
    expect(loaded.commentCount).toBe(1);
    for (const platform of ['whatsapp', 'facebook', 'x'] as const) {
      expect(decodeURIComponent(component.shareUrl(loaded, platform))).toContain(new URL('creativity/8', document.baseURI).href);
    }
  });

  it('changes and removes a reaction without changing other visitors counts', () => {
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    http.expectOne(r => r.url === url).flush({ Success: true, Data: [{ ...item, liked: true, reaction: 'Love', reactionCounts: { Love: 1, Wow: 2 }, likeCount: 3 }], Message: '' });
    const component = fixture.componentInstance;
    const loaded = component.items[0];
    component.setReaction(loaded, 'Wow');
    const change = http.expectOne(`${url}/8/reaction`);
    expect(change.request.body.reaction).toBe('Wow');
    expect(loaded.reaction).toBe('Love');
    change.flush({ Success: true, Data: { reaction: 'Wow' }, Message: '' });
    expect(loaded.likeCount).toBe(3);
    expect(loaded.reactionCounts.Love).toBe(0);
    expect(loaded.reactionCounts.Wow).toBe(3);
    component.setReaction(loaded, 'Wow');
    const remove = http.expectOne(`${url}/8/reaction`);
    expect(remove.request.body.reaction).toBeNull();
    remove.flush({ Success: true, Data: { reaction: null }, Message: '' });
    expect(loaded.reactionCounts.Wow).toBe(2);
    expect(loaded.likeCount).toBe(2);
  });

  it('opens the reaction popup on long press without toggling like, and picks a reaction', async () => {
    jasmine.clock().install();
    try {
      const fixture = TestBed.createComponent(PublicFeedComponent);
      fixture.detectChanges();
      http.expectOne(r => r.url === url).flush({ Success: true, Data: [{ ...item }], Message: '' });
      await fixture.whenStable();
      const element = fixture.nativeElement as HTMLElement;
      const like = element.querySelector('button.like-button') as HTMLButtonElement;

      like.dispatchEvent(new Event('pointerdown'));
      jasmine.clock().tick(PublicFeedComponent.longPressMs + 1);
      like.dispatchEvent(new Event('pointerup'));
      like.click();
      await fixture.whenStable();
      expect(element.querySelectorAll('.popup-reaction').length).toBe(7);
      http.expectNone(`${url}/8/reaction`);

      (element.querySelector('.popup-reaction[aria-label="प्रेम"]') as HTMLButtonElement).click();
      const request = http.expectOne(`${url}/8/reaction`);
      expect(request.request.body.reaction).toBe('Love');
      request.flush({ Success: true, Data: { reaction: 'Love' }, Message: '' });
      await fixture.whenStable();
      expect(element.querySelector('.reaction-popup')).toBeNull();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('renders the feed and asynchronous interaction updates without manual change detection', async () => {
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('रचनाएँ लोड हो रही हैं');

    http.expectOne(r => r.url === url).flush({ Success: true, Data: [{ ...item }], Message: '' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Poem');
    expect(element.textContent).not.toContain('रचनाएँ लोड हो रही हैं');
    expect(element.querySelector('.reaction-popup')).toBeNull();
    expect(element.querySelector('.bi-whatsapp')).not.toBeNull();
    expect(element.querySelector('.bi-facebook')).not.toBeNull();
    expect(element.querySelector('.bi-twitter-x')).not.toBeNull();

    const like = element.querySelector('button.like-button') as HTMLButtonElement;
    like.click();
    http.expectOne(`${url}/8/reaction`).flush({ Success: true, Data: { reaction: 'Like' }, Message: '' });
    await fixture.whenStable();
    expect(like.classList).toContain('active');
    expect(element.querySelector('.reaction-summary')?.textContent).toContain('2');

    const commentsButton = element.querySelector('button.btn[aria-expanded]') as HTMLButtonElement;
    commentsButton.click();
    http.expectOne(r => r.url === `${url}/8/comments` && r.method === 'GET')
      .flush({ Success: true, Data: [{ id: 1, name: 'Reader', content: 'Beautiful', createdAt: item.createdAt, parentId: null }], Message: '' });
    http.expectOne(r => r.url === `${url}/8/comments` && r.params.get('parentId') === '1')
      .flush({ Success: true, Data: [{ id: 2, name: 'Another reader', content: 'Agreed', createdAt: item.createdAt, parentId: 1 }], Message: '' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Beautiful');
    expect(element.textContent).toContain('Agreed');
    const component = fixture.componentInstance;
    component.states[8].replyTo = component.states[8].comments[0];
    component.states[8].name = 'Third reader';
    component.states[8].content = 'Thank you';
    component.addComment(component.items[0]);
    const reply = http.expectOne(r => r.method === 'POST' && r.url === `${url}/8/comments`);
    expect(reply.request.body).toEqual({ name: 'Third reader', content: 'Thank you', parentId: 1 });
    component.loadReplies(component.items[0], 1);
    http.expectNone(r => r.method === 'GET' && r.url === `${url}/8/comments`);
    reply.flush({ Success: true, Data: { id: 3, name: 'Third reader', content: 'Thank you', createdAt: item.createdAt, parentId: 1 }, Message: '' });
    http.expectOne(r => r.url === `${url}/8/comments` && r.params.get('parentId') === '1')
      .flush({ Success: true, Data: [{ id: 3, name: 'Third reader', content: 'Thank you', createdAt: item.createdAt, parentId: 1 }], Message: '' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Thank you');
  });

  it('filters the public feed on the server and resets pagination', () => {
    params.next(convertToParamMap({}));
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    http.expectOne(r => r.url === url && !r.params.has('type')).flush({ Success: true, Data: [{ ...item }], Message: '' });
    fixture.componentInstance.selectType('Story');
    const request = http.expectOne(r => r.url === url && r.params.get('type') === 'Story');
    expect(request.request.params.get('offset')).toBe('0');
    request.flush({ Success: true, Data: [], Message: '' });
    expect(fixture.componentInstance.items).toEqual([]);
  });

  it('renders a request error instead of leaving the loading message', async () => {
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    http.expectOne(r => r.url === url).flush('failed', { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('रचनाएँ लोड नहीं हो सकीं');
    expect(element.textContent).not.toContain('रचनाएँ लोड हो रही हैं');
  });

  it('does not change the like count when saving fails', () => {
    const fixture = TestBed.createComponent(PublicFeedComponent);
    fixture.detectChanges();
    http.expectOne(r => r.url === url).flush({ Success: true, Data: [{ ...item }], Message: '' });
    const component = fixture.componentInstance;
    component.setReaction(component.items[0], 'Wow');
    http.expectOne(`${url}/8/reaction`).flush('failed', { status: 500, statusText: 'Error' });
    expect(component.items[0].liked).toBeFalse();
    expect(component.items[0].likeCount).toBe(1);
    expect(component.states[8].error).not.toBe('');
  });
});
