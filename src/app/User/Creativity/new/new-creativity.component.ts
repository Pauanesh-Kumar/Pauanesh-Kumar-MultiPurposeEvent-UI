import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CreativityType, CreativityStatus } from '../../../Models/interfaces/creativity.data';
import { CreativityService } from '../../../Services/creativity-api.service';
import { WritingReviewComponent } from '../writing-review/writing-review.component';
import { of, switchMap, tap } from 'rxjs';
import { MEDIA_ACCEPT, mediaFileError } from '../../../Shared/media-validation';

@Component({
  selector: 'app-new-creativity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, WritingReviewComponent],
  templateUrl: './new-creativity.component.html',
  styleUrl: './new-creativity.component.scss'
})
export class NewCreativityComponent {
  readonly poemForm: FormGroup;
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly mediaError = signal('');
  readonly mediaAccept = MEDIA_ACCEPT;
  private selectedFile: File | null = null;
  private savedId: number | null = null;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly creativityService: CreativityService,
    private readonly router: Router
  ) {
    this.poemForm = this.formBuilder.nonNullable.group({
      type: this.formBuilder.nonNullable.control<CreativityType>('Poetry'),
      title: ['', [Validators.required, Validators.maxLength(200)]],
      content: ['', [Validators.required, Validators.maxLength(20000)]],
      mediaUrl: ['', Validators.maxLength(2048)],
      category: ['', Validators.maxLength(100)],
      tags: ['', Validators.maxLength(1000)],
      dedication: ['', Validators.maxLength(500)],
      mood: ['', Validators.maxLength(100)],
      status: this.formBuilder.nonNullable.control<CreativityStatus>('Public')
    });
  }

  onFileSelected(event: Event): void {
    this.selectedFile = (event.target as HTMLInputElement).files?.item(0) ?? null;
    this.mediaError.set(mediaFileError(this.selectedFile));
  }

  onSubmit(): void {
    if (this.poemForm.invalid || this.isSubmitting() || this.mediaError()) {
      this.poemForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const save = this.savedId === null
      ? this.creativityService.create(this.poemForm.getRawValue())
      : this.creativityService.update(this.savedId, this.poemForm.getRawValue());
    save.pipe(
      tap(item => this.savedId = item.id),
      switchMap(item => this.selectedFile ? this.creativityService.uploadMedia(item.id, this.selectedFile) : of(null))
    ).subscribe({
      next: () => this.router.navigate(['/user/creativity/view']),
      error: () => {
        this.errorMessage.set(this.savedId === null
          ? 'रचना सहेजी नहीं जा सकी। कृपया फिर प्रयास करें।'
          : 'रचना सहेज दी गई है, लेकिन फ़ाइल नहीं जुड़ी। दोबारा सहेजें या बाद में संपादन से जोड़ें।');
        this.isSubmitting.set(false);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/user/creativity/view']);
  }
}
