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

  get user(): JwtPayload | null {
    return this.authService.currentUser();
  }

  get displayName(): string {
    const user = this.user;
    const name: unknown = user?.name ?? user?.['unique_name'] ?? user?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
    return typeof name === 'string' && name.trim() ? name.trim() : 'User';
  }

  logOut() {
    this.authService.logout();
    return this.router.navigate(['/login']);
  }
  getUserInitials(): string {
    const names = this.displayName.split(/\s+/);
    return (names[0]?.charAt(0) || '') + (names[1]?.charAt(0) || '');
  }

  getUserColor(): string {
    const name = this.displayName;
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    return colors[Math.abs(hash) % colors.length];
  }
}
