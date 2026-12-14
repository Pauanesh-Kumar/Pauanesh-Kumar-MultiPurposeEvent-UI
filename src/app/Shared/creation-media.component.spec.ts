import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { CreationMediaComponent } from './creation-media.component';

describe('CreationMediaComponent', () => {
  it('uses the public range-capable URL for videos', async () => {
    await TestBed.configureTestingModule({ imports: [CreationMediaComponent], providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] }).compileComponents();
    const fixture = TestBed.createComponent(CreationMediaComponent);
    fixture.componentRef.setInput('id', 4);
    fixture.componentRef.setInput('isPublic', true);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiAddress}/Creativity/4/media`;
    http.expectOne(url).flush({ Success: true, Data: { media: { fileName: 'art.mp4', contentType: 'video/mp4' } } });
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect((fixture.nativeElement.querySelector('video') as HTMLVideoElement).getAttribute('src')).toBe(`${url}/content`);
    http.verify();
  });

  it('fetches private media through the authenticated HTTP client', async () => {
    await TestBed.configureTestingModule({ imports: [CreationMediaComponent], providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()] }).compileComponents();
    const fixture = TestBed.createComponent(CreationMediaComponent);
    fixture.componentRef.setInput('id', 5);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiAddress}/Creativity/5/media`;
    http.expectOne(url).flush({ Success: true, Data: { media: { fileName: 'art.png', contentType: 'image/png' } } });
    fixture.componentInstance.show();
    const request = http.expectOne(`${url}/content`);
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['test'], { type: 'image/png' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.url()).toMatch(/^blob:/);
    fixture.destroy();
    http.verify();
  });
});
