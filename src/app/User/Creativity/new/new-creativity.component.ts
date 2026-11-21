import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CreativityType, CreativityStatus } from '../../../Models/interfaces/creativity.data';
import { CreativityService } from '../../../Services/creativity-api.service';

@Component({
  selector: 'app-new-creativity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './new-creativity.component.html',
  styleUrl: './new-creativity.component.scss'
})
export class NewCreativityComponent {
  readonly poemForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';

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

  onSubmit(): void {
    if (this.poemForm.invalid || this.isSubmitting) {
      this.poemForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.creativityService.create(this.poemForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/user/creativity/view']),
      error: () => {
        this.errorMessage = 'रचना सहेजी नहीं जा सकी। कृपया फिर प्रयास करें।';
        this.isSubmitting = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/user/creativity/view']);
  }
}
