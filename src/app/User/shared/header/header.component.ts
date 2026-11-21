import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';
import { JwtPayload } from '../../../Models/interfaces/jwt-payload';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styles: [],
  standalone: true,
  imports: [RouterLink],
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  user: JwtPayload | any;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);
  constructor() {
    this.user = this.authService.currentUser;
  }

  logOut() {
    this.authService.logout();
    this.user = this.authService.currentUser;
    return this.router.navigate(['/login']);
  }
  getUserInitials(): string {
    if (!this.user?.name) return 'U';
    const names = this.user.name.trim().split(' ');
    return (names[0]?.charAt(0) || '') + (names[1]?.charAt(0) || '');
  }

  getUserColor(): string {
    // Simple hash-based color generator for the avatar background (customize as needed)
    if (!this.user?.name) return '#6c757d'; // Default gray
    let hash = 0;
    for (let i = 0; i < this.user.name.length; i++) {
      hash = this.user.name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    return colors[Math.abs(hash) % colors.length];
  }
}
