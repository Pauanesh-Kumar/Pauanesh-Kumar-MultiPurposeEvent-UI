import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiEnvelope } from '../Models/interfaces/creativity-dto.model';
import { PublicComment, PublicCreativity, Reaction } from '../Models/interfaces/public-creativity.model';
import { CreativityType } from '../Models/interfaces/creativity.data';

@Injectable({ providedIn: 'root' })
export class PublicCreativityService {
  private readonly url = `${environment.apiAddress}/public-creativity`;
  private readonly http = inject(HttpClient);

  feed(visitorId: string, offset: number, id?: number, type?: CreativityType): Observable<PublicCreativity[]> {
    let params = new HttpParams().set('visitorId', visitorId).set('offset', offset).set('limit', 20);
    if (id !== undefined) params = params.set('id', id);
    if (type !== undefined) params = params.set('type', type);
    return this.unwrap(this.http.get<ApiEnvelope<PublicCreativity[]>>(this.url, { params }));
  }

  comments(id: number, offset: number, parentId?: number): Observable<PublicComment[]> {
    let params = new HttpParams().set('offset', offset).set('limit', 20);
    if (parentId !== undefined) params = params.set('parentId', parentId);
    return this.unwrap(this.http.get<ApiEnvelope<PublicComment[]>>(`${this.url}/${id}/comments`, { params }));
  }

  react(id: number, visitorId: string, reaction: Reaction | null): Observable<{ reaction: Reaction | null }> {
    return this.unwrap(this.http.put<ApiEnvelope<{ reaction: Reaction | null }>>(`${this.url}/${id}/reaction`, { visitorId, reaction }));
  }

  comment(id: number, name: string, content: string, parentId?: number): Observable<PublicComment> {
    const body = parentId === undefined ? { name, content } : { name, content, parentId };
    return this.unwrap(this.http.post<ApiEnvelope<PublicComment>>(`${this.url}/${id}/comments`, body));
  }

  private unwrap<T>(response: Observable<ApiEnvelope<T>>): Observable<T> {
    return response.pipe(map(result => {
      if (!result?.Success) throw new Error(result?.Message || 'Request failed');
      return result.Data;
    }));
  }
}
