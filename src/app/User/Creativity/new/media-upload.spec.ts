import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreativityService } from '../../../Services/creativity-api.service';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { NewCreativityComponent } from './new-creativity.component';

describe('New creativity media', () => {
  it('retries an upload without creating a duplicate work', async () => {
    const api = jasmine.createSpyObj<CreativityService>('CreativityService', ['create', 'update', 'uploadMedia']);
    const creation: CreativityDto = { id: 7, authorId: 1, type: 'Poetry', title: 'शीर्षक', content: 'पंक्ति', status: 'Public', createdAt: '', updatedAt: '' };
    api.create.and.returnValue(of(creation));
    api.update.and.returnValue(of(creation));
    api.uploadMedia.and.returnValues(throwError(() => new Error('upload failed')), of(undefined));
    await TestBed.configureTestingModule({ imports: [NewCreativityComponent], providers: [provideZonelessChangeDetection(), provideHttpClient(), provideRouter([]), { provide: CreativityService, useValue: api }] }).compileComponents();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const component = TestBed.createComponent(NewCreativityComponent).componentInstance;
    component.poemForm.patchValue({ title: 'शीर्षक', content: 'पंक्ति' });
    const file = new File(['image'], 'art.png', { type: 'image/png' });
    const input = document.createElement('input');
    input.type = 'file';
    const files = new DataTransfer();
    files.items.add(file);
    input.files = files.files;
    input.addEventListener('change', event => component.onFileSelected(event));
    input.dispatchEvent(new Event('change'));
    component.onSubmit();
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(component.errorMessage()).toContain('रचना सहेज दी गई है');
    component.onSubmit();
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.update).toHaveBeenCalledTimes(1);
    expect(api.uploadMedia).toHaveBeenCalledTimes(2);
    expect(router.navigate).toHaveBeenCalledWith(['/user/creativity/view']);
  });
});
