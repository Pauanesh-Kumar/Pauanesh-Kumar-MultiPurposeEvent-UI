import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { MessagesComponent } from './messages.component';

describe('MessagesComponent', () => {
  let http: HttpTestingController;
  const base = `${environment.apiAddress}/direct-messages`;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [MessagesComponent], providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('searches, sends a message and deletes only the selected conversation', () => {
    const fixture = TestBed.createComponent(MessagesComponent);
    http.expectOne(`${base}/conversations`).flush({ Success: true, Data: [] });
    fixture.detectChanges();
    fixture.componentInstance.query = 'Bob';
    fixture.componentInstance.search();
    http.expectOne(`${base}/users?query=Bob`).flush({ Success: true, Data: [{ id: 2, name: 'Bob' }] });
    fixture.componentInstance.select({ id: 2, name: 'Bob' });
    http.expectOne(`${base}/conversations/2`).flush({ Success: true, Data: [] });
    fixture.componentInstance.draft = 'Hello';
    fixture.componentInstance.send();
    const send = http.expectOne(`${base}/conversations/2`);
    expect(send.request.method).toBe('POST');
    expect(send.request.body).toEqual({ content: 'Hello' });
    send.flush({ Success: true, Data: { id: 3, senderId: 1, recipientId: 2, content: 'Hello', createdAt: '2026-01-01' } });
    http.expectOne(`${base}/conversations`).flush({ Success: true, Data: [{ id: 2, name: 'Bob' }] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Hello');
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.removeConversation();
    const remove = http.expectOne(`${base}/conversations/2`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush({ Success: true, Data: { deleted: true } });
    http.expectOne(`${base}/conversations`).flush({ Success: true, Data: [] });
    expect(fixture.componentInstance.messages()).toEqual([]);
    fixture.destroy();
  });

  it('keeps unsent text and reports a send failure', () => {
    const fixture = TestBed.createComponent(MessagesComponent);
    http.expectOne(`${base}/conversations`).flush({ Success: true, Data: [] });
    fixture.componentInstance.select({ id: 2, name: 'Bob' });
    http.expectOne(`${base}/conversations/2`).flush({ Success: true, Data: [] });
    fixture.componentInstance.draft = 'Hello';
    fixture.componentInstance.send();
    http.expectOne(`${base}/conversations/2`).flush('failed', { status: 503, statusText: 'Unavailable' });
    expect(fixture.componentInstance.draft).toBe('Hello');
    expect(fixture.componentInstance.error()).toContain('भेजा नहीं जा सका');
    fixture.destroy();
  });
});
