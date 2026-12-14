import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreativityData } from '../Models/interfaces/creativity.data';
import { ApiEnvelope, CreativityDto, CreativityFeedbackSummary } from '../Models/interfaces/creativity-dto.model';

@Injectable({ providedIn: 'root' })
export class CreativityService {
  private readonly apiUrl = `${environment.apiAddress}/Creativity`;

  constructor(private readonly http: HttpClient) {}

  getByAuthor(authorId: number): Observable<CreativityDto[]> {
    return this.unwrap(this.http.get<ApiEnvelope<CreativityDto[]>>(`${this.apiUrl}/author/${authorId}`));
  }

  getById(id: number): Observable<CreativityDto> {
    return this.unwrap(this.http.get<ApiEnvelope<CreativityDto>>(`${this.apiUrl}/${id}`));
  }

  create(item: CreativityData): Observable<CreativityDto> {
    return this.unwrap(this.http.post<ApiEnvelope<CreativityDto>>(this.apiUrl, this.toPayload(item)));
  }

  update(id: number, item: CreativityData): Observable<CreativityDto> {
    return this.unwrap(this.http.put<ApiEnvelope<CreativityDto>>(`${this.apiUrl}/${id}`, this.toPayload(item)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  uploadMedia(id: number, file: File): Observable<void> {
    const data = new FormData();
    data.append('file', file);
    return this.http.put<void>(`${this.apiUrl}/${id}/media`, data);
  }

  deleteMedia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}/media`);
  }

  getFeedbackSummary(id: number): Observable<CreativityFeedbackSummary> {
    return this.unwrap(this.http.get<ApiEnvelope<CreativityFeedbackSummary>>(`${this.apiUrl}/${id}/feedback-summary`));
  }

  private toPayload(item: CreativityData): CreativityData {
    return { ...item, mediaUrl: item.mediaUrl?.trim() || null };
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
