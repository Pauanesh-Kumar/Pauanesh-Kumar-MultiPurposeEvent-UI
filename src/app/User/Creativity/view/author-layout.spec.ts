import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { AuthService } from '../../../Services/auth.service';
import { CreativityService } from '../../../Services/creativity-api.service';
import { ViewCreativityComponent } from './view-creativity.component';

describe('Author creativity layout', () => {
  it('renders the complete work in a public-style canvas with author actions', async () => {
    const creation: CreativityDto = {
      id: 8, authorId: 1, type: 'Story', title: 'कहानी', content: 'पहली पंक्ति\nदूसरी पंक्ति',
      status: 'Private', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z'
    };
    const service = jasmine.createSpyObj<CreativityService>('CreativityService', ['getByAuthor', 'delete']);
    service.getByAuthor.and.returnValue(of([creation]));
    await TestBed.configureTestingModule({
      imports: [ViewCreativityComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: AuthService, useValue: { currentUser: () => ({ UserId: '1' }) } },
        { provide: CreativityService, useValue: service }]
    }).compileComponents();
    const fixture = TestBed.createComponent(ViewCreativityComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.creation-card')?.getAttribute('data-type')).toBe('Story');
    expect(element.querySelector('.creation-text')?.textContent).toBe(creation.content);
    expect(element.querySelector('.author-status')?.textContent).toContain('Private');
    expect(element.querySelector('a[href="/user/creativity/edit/8"]')).not.toBeNull();
    expect(element.querySelector('a[href="/user/creativity/summary/8"]')).not.toBeNull();
    expect(element.querySelector('.author-actions button')?.textContent).toContain('हटाएँ');
  });
});
