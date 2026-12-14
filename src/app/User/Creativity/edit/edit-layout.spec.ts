import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { CreativityService } from '../../../Services/creativity-api.service';
import { EditCreativityComponent } from './new-creativity-component';

const creation: CreativityDto = {
  id: 8, authorId: 1, type: 'Poetry', title: 'शीर्षक', content: 'पहली पंक्ति\nदूसरी पंक्ति',
  category: 'वर्षा', tags: 'कविता', dedication: 'माँ', mood: 'शांत', mediaUrl: null,
  status: 'Private', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z'
};

describe('Creativity edit layout', () => {
  it('renders the editable canvas and saves all fields including visibility', async () => {
    const response = new Subject<CreativityDto>();
    const service = jasmine.createSpyObj<CreativityService>('CreativityService', ['getById', 'update']);
    service.getById.and.returnValue(of(creation));
    service.update.and.returnValue(response);
    await TestBed.configureTestingModule({
      imports: [EditCreativityComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '8' }) } } },
        { provide: CreativityService, useValue: service }]
    }).compileComponents();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(EditCreativityComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.creation-card')?.getAttribute('data-type')).toBe('Poetry');
    expect((element.querySelector('#edit-content') as HTMLTextAreaElement).value).toBe(creation.content);
    expect((element.querySelector('input[value="Private"]') as HTMLInputElement).checked).toBeTrue();

    const title = element.querySelector('#edit-title') as HTMLInputElement;
    title.value = 'नया शीर्षक';
    title.dispatchEvent(new Event('input'));
    const type = element.querySelector('#edit-type') as HTMLSelectElement;
    type.value = 'Story';
    type.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(element.querySelector('.creation-card')?.getAttribute('data-type')).toBe('Story');
    (element.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    expect(service.update).toHaveBeenCalledWith(8, jasmine.objectContaining({
      title: 'नया शीर्षक', type: 'Story', content: creation.content, status: 'Private',
      category: creation.category, tags: creation.tags, dedication: creation.dedication, mood: creation.mood
    }));
    await fixture.whenStable();
    expect((element.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBeTrue();
    response.next(creation);
    expect(router.navigate).toHaveBeenCalledWith(['/user/creativity/view']);
  });
});
