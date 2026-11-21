import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { PoemData } from '../Models/interfaces/creativity.data';
import { PoemDto } from '../Models/interfaces/creativity-dto.model';
import { PoetryService } from './creativity-api.service';

describe('PoetryService', () => {
  let service: PoetryService;
  let http: HttpTestingController;
  const apiUrl = `${environment.apiAddress}/Creativity`;
  const poemRequest: PoemData = {
    type: 'Poetry',
    title: 'A poem',
    content: 'Some poetry content',
    category: 'Nature',
    mediaUrl: null,
    status: 'Draft'
  };
  const poem: PoemDto = {
    ...poemRequest,
    id: 12,
    authorId: 7,
    createdAt: '2026-01-02T03:04:05Z',
    updatedAt: '2026-01-02T03:04:05Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PoetryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates a poem without accepting client-supplied ownership or timestamps', () => {
    service.savePoem(poemRequest).subscribe(result => expect(result).toEqual(poem));

    const request = http.expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(poemRequest);
    expect(request.request.body.authorId).toBeUndefined();
    expect(request.request.body.createdAt).toBeUndefined();
    request.flush({ Success: true, Data: poem, Message: 'Created' });
  });

  it('loads creative work for the signed-in author', () => {
    service.getPoemsByAuthor(7).subscribe(result => expect(result).toEqual([poem]));

    const request = http.expectOne(`${apiUrl}/author/7`);
    expect(request.request.method).toBe('GET');
    request.flush({ Success: true, Data: [poem], Message: 'Loaded' });
  });

  it('updates and deletes using the poem resource route', () => {
    service.updatePoem(12, poemRequest).subscribe(result => expect(result).toEqual(poem));
    const update = http.expectOne(`${apiUrl}/12`);
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual(poemRequest);
    update.flush({ Success: true, Data: poem, Message: 'Updated' });

    service.deletePoem(12).subscribe();
    const remove = http.expectOne(`${apiUrl}/12`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
