import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PoemDto } from '../../../Models/interfaces/creativity-dto.model';
import { AuthService } from '../../../Services/auth.service';
import { PoetryService } from '../../../Services/creativity-api.service';

@Component({
  selector: 'app-view-creativity-component',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './view-creativity.component.content.html',
  styleUrl: './view-creativity.component.scss'
})
export class ViewPoetryComponent implements OnInit {
  poems: PoemDto[] = [];
  filterType = '';
  isLoading = true;
  errorMessage = '';

  get filteredPoems(): PoemDto[] {
    return this.filterType ? this.poems.filter(poem => poem.type === this.filterType) : this.poems;
  }

  onTypeChange(event: Event): void {
    this.filterType = (event.target as HTMLSelectElement).value;
  }

  constructor(
    private readonly poetryService: PoetryService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    const authorId = Number(this.authService.currentUser()?.['UserId']);
    if (!Number.isInteger(authorId) || authorId <= 0) {
      this.errorMessage = 'आपका उपयोगकर्ता विवरण उपलब्ध नहीं है। कृपया फिर से साइन इन करें।';
      this.isLoading = false;
      return;
    }

    this.poetryService.getPoemsByAuthor(authorId).subscribe({
      next: poems => {
        this.poems = poems;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'रचनाएँ लोड नहीं हो सकीं। कृपया फिर प्रयास करें।';
        this.isLoading = false;
      }
    });
  }

  deletePoem(poem: PoemDto): void {
    if (!window.confirm(`“${poem.title}” को हटाएँ? यह कार्रवाई वापस नहीं की जा सकती।`)) {
      return;
    }

    this.poetryService.deletePoem(poem.id).subscribe({
      next: () => this.poems = this.poems.filter(item => item.id !== poem.id),
      error: () => this.errorMessage = 'रचना हटाई नहीं जा सकी। कृपया फिर प्रयास करें।'
    });
  }
}
