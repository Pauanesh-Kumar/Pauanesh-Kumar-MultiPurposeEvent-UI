import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CreativityType, CreativityStatus } from '../../../Models/interfaces/creativity.data';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { CreativityService } from '../../../Services/creativity-api.service';

@Component({
  selector: 'app-edit-creativity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit-creativity.component.html',
  styleUrl: './new-creativity-component.scss'
})
export class EditCreativityComponent implements OnInit {
  readonly poemForm: FormGroup;
  poemId = 0;
  isLoading = true;
  isLoaded = false;
  isSubmitting = false;
  errorMessage = '';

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
      this.errorMessage = 'रचना का पहचान क्रमांक अमान्य है।';
      this.isLoading = false;
      return;
    }

    this.creativityService.getById(this.poemId).subscribe({
      next: poem => {
        this.poemForm.patchValue(this.toFormValue(poem));
        this.isLoaded = true;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'रचना लोड नहीं हो सकी या आपको इसे देखने की अनुमति नहीं है।';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.poemForm.invalid || this.isSubmitting) {
      this.poemForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.creativityService.update(this.poemId, this.poemForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/user/creativity/view']),
      error: () => {
        this.errorMessage = 'रचना अपडेट नहीं हो सकी। कृपया फिर प्रयास करें।';
        this.isSubmitting = false;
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
