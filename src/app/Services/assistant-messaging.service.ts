import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiEnvelope } from '../Models/interfaces/creativity-dto.model';

export interface QuestionSource { id: number; title: string; type: string; category: string | null; }
export interface QuestionAnswer { answer: string; sources: QuestionSource[]; }
export interface ChatUser { id: number; name: string; }
export interface ChatMessage { id: number; senderId: number; recipientId: number; content: string; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class AssistantMessagingService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiAddress;

  ask(question: string) {
    return this.http.post<ApiEnvelope<QuestionAnswer>>(`${this.base}/public-questions`, { question }).pipe(map(this.unwrap));
  }
  search(query: string) {
    return this.http.get<ApiEnvelope<ChatUser[]>>(`${this.base}/direct-messages/users`, { params: { query } }).pipe(map(this.unwrap));
  }
  conversations() {
    return this.http.get<ApiEnvelope<ChatUser[]>>(`${this.base}/direct-messages/conversations`).pipe(map(this.unwrap));
  }
  messages(peerId: number, before?: number) {
    const params = before ? new HttpParams().set('before', before) : new HttpParams();
    return this.http.get<ApiEnvelope<ChatMessage[]>>(`${this.base}/direct-messages/conversations/${peerId}`, { params }).pipe(map(this.unwrap));
  }
  send(peerId: number, content: string) {
    return this.http.post<ApiEnvelope<ChatMessage>>(`${this.base}/direct-messages/conversations/${peerId}`, { content }).pipe(map(this.unwrap));
  }
  deleteConversation(peerId: number) {
    return this.http.delete<ApiEnvelope<{ deleted: boolean }>>(`${this.base}/direct-messages/conversations/${peerId}`).pipe(map(this.unwrap));
  }
  private unwrap<T>(envelope: ApiEnvelope<T>): T {
    if (!envelope?.Success) throw new Error(envelope?.Message || 'Request failed');
    return envelope.Data;
  }
}
