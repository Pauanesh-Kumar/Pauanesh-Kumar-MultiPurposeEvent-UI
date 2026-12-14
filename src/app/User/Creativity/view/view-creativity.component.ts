import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CreativityDto } from '../../../Models/interfaces/creativity-dto.model';
import { AuthService } from '../../../Services/auth.service';
import { CreativityService } from '../../../Services/creativity-api.service';
import { CreationMediaComponent } from '../../../Shared/creation-media.component';

@Component({
  selector: 'app-view-creativity-component',
  standalone: true,
  imports: [CommonModule, RouterLink, CreationMediaComponent],
  templateUrl: './view-creativity.component.content.html',
  styleUrl: './author-creativity.component.scss'
})
export class ViewCreativityComponent implements OnInit {
  readonly poems = signal<CreativityDto[]>([]);
  readonly filterType = signal('');
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  get filteredCreativities(): CreativityDto[] {
    const type = this.filterType();
    return type ? this.poems().filter(poem => poem.type === type) : this.poems();
  }

  onTypeChange(event: Event): void {
    this.filterType.set((event.target as HTMLSelectElement).value);
  }

  constructor(
    private readonly creativityService: CreativityService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    const authorId = Number(this.authService.currentUser()?.['UserId']);
    if (!Number.isInteger(authorId) || authorId <= 0) {
      this.errorMessage.set('आपका उपयोगकर्ता विवरण उपलब्ध नहीं है। कृपया फिर से साइन इन करें।');
      this.isLoading.set(false);
      return;
    }

    this.creativityService.getByAuthor(authorId).subscribe({
      next: poems => {
        this.poems.set(poems);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('रचनाएँ लोड नहीं हो सकीं। कृपया फिर प्रयास करें।');
        this.isLoading.set(false);
      }
    });
  }

  deleteCreativity(poem: CreativityDto): void {
    if (!window.confirm(`“${poem.title}” को हटाएँ? यह कार्रवाई वापस नहीं की जा सकती।`)) {
      return;
    }

    this.creativityService.delete(poem.id).subscribe({
      next: () => this.poems.update(items => items.filter(item => item.id !== poem.id)),
      error: () => this.errorMessage.set('रचना हटाई नहीं जा सकी। कृपया फिर प्रयास करें।')
    });
  }
}
