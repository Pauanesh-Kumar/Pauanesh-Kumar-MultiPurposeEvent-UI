import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CreativityType, CreativityStatus } from '../../../Models/interfaces/creativity.data';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { CreativityService } from '../../../Services/creativity-api.service';
import { WritingReviewComponent } from '../writing-review/writing-review.component';
import { of, switchMap } from 'rxjs';
import { MEDIA_ACCEPT, mediaFileError } from '../../../Shared/media-validation';

@Component({
  selector: 'app-edit-creativity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, WritingReviewComponent],
  templateUrl: './edit-creativity.component.html',
  styleUrl: './edit-creativity.component.scss'
})
export class EditCreativityComponent implements OnInit {
  readonly poemForm: FormGroup;
  poemId = 0;
  readonly isLoading = signal(true);
  readonly isLoaded = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly mediaError = signal('');
  readonly mediaAccept = MEDIA_ACCEPT;
  removeMedia = false;
  private selectedFile: File | null = null;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly route: ActivatedRoute,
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

  ngOnInit(): void {
    this.poemId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(this.poemId) || this.poemId <= 0) {
      this.errorMessage.set('रचना का पहचान क्रमांक अमान्य है।');
      this.isLoading.set(false);
      return;
    }

    this.creativityService.getById(this.poemId).subscribe({
      next: poem => {
        this.poemForm.patchValue(this.toFormValue(poem));
        this.isLoaded.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('रचना लोड नहीं हो सकी या आपको इसे देखने की अनुमति नहीं है।');
        this.isLoading.set(false);
      }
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
    let saved = false;
    this.creativityService.update(this.poemId, this.poemForm.getRawValue()).pipe(
      switchMap(() => {
        saved = true;
        if (this.selectedFile) return this.creativityService.uploadMedia(this.poemId, this.selectedFile);
        if (this.removeMedia) return this.creativityService.deleteMedia(this.poemId);
        return of(null);
      })
    ).subscribe({
      next: () => this.router.navigate(['/user/creativity/view']),
      error: () => {
        this.errorMessage.set(saved ? 'रचना सहेजी गई, लेकिन फ़ाइल नहीं बदली। कृपया दोबारा प्रयास करें।' : 'रचना अपडेट नहीं हो सकी। कृपया फिर प्रयास करें।');
        this.isSubmitting.set(false);
      }
    });
  }

  private toFormValue(poem: CreativityDto) {
    return {
      type: poem.type,
      title: poem.title,
      content: poem.content,
      mediaUrl: poem.mediaUrl ?? '',
      category: poem.category ?? '',
      tags: poem.tags ?? '',
      dedication: poem.dedication ?? '',
      mood: poem.mood ?? '',
      status: poem.status
    };
  }
}
