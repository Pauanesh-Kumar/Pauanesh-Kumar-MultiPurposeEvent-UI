import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';
import { NgIf } from '@angular/common';
import { JwtPayload } from 'jwt-decode';



@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  standalone: true,
  imports: [RouterLink, NgIf],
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
}
