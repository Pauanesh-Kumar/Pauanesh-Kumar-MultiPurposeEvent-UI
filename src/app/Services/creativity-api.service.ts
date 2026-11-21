import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { PoemData } from '../Models/interfaces/creativity.data';
import { ApiEnvelope, PoemDto } from '../Models/interfaces/creativity-dto.model';

@Injectable({ providedIn: 'root' })
export class PoetryService {
  private readonly apiUrl = `${environment.apiAddress}/Creativity`;

  constructor(private readonly http: HttpClient) {}

  getPoemsByAuthor(authorId: number): Observable<PoemDto[]> {
    return this.unwrap(this.http.get<ApiEnvelope<PoemDto[]>>(`${this.apiUrl}/author/${authorId}`));
  }

  getPoem(id: number): Observable<PoemDto> {
    return this.unwrap(this.http.get<ApiEnvelope<PoemDto>>(`${this.apiUrl}/${id}`));
  }

  savePoem(poem: PoemData): Observable<PoemDto> {
    return this.unwrap(this.http.post<ApiEnvelope<PoemDto>>(this.apiUrl, this.toPayload(poem)));
  }

  updatePoem(id: number, poem: PoemData): Observable<PoemDto> {
    return this.unwrap(this.http.put<ApiEnvelope<PoemDto>>(`${this.apiUrl}/${id}`, this.toPayload(poem)));
  }

  deletePoem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private toPayload(poem: PoemData): PoemData {
    return { ...poem, mediaUrl: poem.mediaUrl?.trim() || null };
  }

  private unwrap<T>(response: Observable<ApiEnvelope<T>>): Observable<T> {
    return response.pipe(
      map(envelope => {
        if (!envelope?.Success) {
          throw new Error(envelope?.Message || 'The creativity request failed.');
        }
        return envelope.Data;
      })
    );
  }
}
