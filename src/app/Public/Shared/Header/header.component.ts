// src/app/Public/Shared/Header/header.component.ts
import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Directly use the signals from AuthService
  user = this.authService.currentUser;           // Signal<JwtPayload | null>
  isLoggedIn = this.authService.isLoggedIn;     // Signal<boolean>

  // ← THIS IS THE FIX: make it a computed signal
  isAdmin = computed(() => this.user()?.['IsAdmin'] === 'True');

  // Reactive name & initials
  userName = computed(() => this.user()?.name || 'User');
  userInitials = computed(() => {
    const name = this.userName();
    if (!name) return 'U';
    return name.trim()
      .split(' ')
      .map(n => n[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2) || 'U';
  });

  // Avatar color (deterministic)
  getAvatarColor(): string {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
    const name = this.userName();
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  }

  menuOpen = false;
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  logOut() {
    this.authService.logout();
    this.menuOpen = false;
    this.router.navigate(['/login']);
  }
}